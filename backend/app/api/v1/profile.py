import io
from typing import Annotated

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import Profile, User
from app.schemas.profile import CVProfileResponse, ProfileUpdate
from app.services.cv_extractor import CVExtractor
from app.services.storage_service import StorageService

router = APIRouter()
storage = StorageService()
extractor = CVExtractor()

ALLOWED_CONTENT_TYPES = {
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
}


@router.post("/upload-cv", response_model=CVProfileResponse, status_code=status.HTTP_201_CREATED)
async def upload_cv(
    file: Annotated[UploadFile, File(description="DOCX CV file")],
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> CVProfileResponse:
    """Upload a DOCX CV file. Parses it and stores the structured profile."""
    # Validate content type
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        if not (file.filename or "").lower().endswith(".docx"):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Only DOCX files are supported",
            )

    # Read file content
    content = await file.read()

    # Validate file size
    if len(content) > settings.max_file_size_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File exceeds maximum size of {settings.MAX_FILE_SIZE_MB}MB",
        )

    if len(content) == 0:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Uploaded file is empty",
        )

    # Extract CV data
    try:
        cv_data = extractor.extract(content)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Could not parse DOCX file: {str(exc)}",
        )

    # Upload original to MinIO
    storage_key = f"cv/{current_user.id}/{file.filename}"
    try:
        await storage.upload_file(
            key=storage_key,
            data=io.BytesIO(content),
            content_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to store CV file",
        )

    # Upsert profile in database
    result = await db.execute(
        select(Profile).where(Profile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()

    if profile is None:
        profile = Profile(
            user_id=current_user.id,
            cv_data=cv_data,
            original_filename=file.filename,
            storage_key=storage_key,
        )
        db.add(profile)
    else:
        profile.cv_data = cv_data
        profile.original_filename = file.filename
        profile.storage_key = storage_key

    await db.commit()
    await db.refresh(profile)
    return CVProfileResponse.model_validate(profile)


@router.get("/", response_model=CVProfileResponse)
async def get_profile(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> CVProfileResponse:
    """Return the current user's parsed CV profile."""
    result = await db.execute(
        select(Profile).where(Profile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No CV profile found. Please upload a CV first.",
        )
    return CVProfileResponse.model_validate(profile)


@router.put("/", response_model=CVProfileResponse)
async def update_profile(
    updates: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> CVProfileResponse:
    """Update CV profile data."""
    result = await db.execute(
        select(Profile).where(Profile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No CV profile found. Please upload a CV first.",
        )

    if updates.cv_data is not None:
        profile.cv_data = updates.cv_data

    await db.commit()
    await db.refresh(profile)
    return CVProfileResponse.model_validate(profile)


@router.delete("/", status_code=status.HTTP_204_NO_CONTENT)
async def delete_profile(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    """Delete the current user's CV profile and remove the file from storage."""
    result = await db.execute(
        select(Profile).where(Profile.user_id == current_user.id)
    )
    profile = result.scalar_one_or_none()
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No CV profile found",
        )

    # Remove from MinIO
    if profile.storage_key:
        try:
            await storage.delete_file(profile.storage_key)
        except Exception:
            pass  # Don't fail the delete if storage removal fails

    await db.delete(profile)
    await db.commit()
