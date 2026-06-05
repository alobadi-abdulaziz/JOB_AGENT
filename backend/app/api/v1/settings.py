from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.security import encrypt_api_key
from app.models.models import User, UserSettings
from app.schemas.settings import APIKeyUpdate, SettingsResponse

router = APIRouter()


async def _get_or_create_settings(user_id, db: AsyncSession) -> UserSettings:
    result = await db.execute(
        select(UserSettings).where(UserSettings.user_id == user_id)
    )
    settings_obj = result.scalar_one_or_none()
    if settings_obj is None:
        settings_obj = UserSettings(user_id=user_id)
        db.add(settings_obj)
        await db.flush()
    return settings_obj


@router.get("/", response_model=SettingsResponse)
async def get_settings(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> SettingsResponse:
    """Return the current user's settings (API key presence, model preference)."""
    settings_obj = await _get_or_create_settings(current_user.id, db)
    await db.commit()
    return SettingsResponse.from_orm_with_key_check(settings_obj)


@router.put("/api-key", response_model=SettingsResponse)
async def update_api_key(
    body: APIKeyUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> SettingsResponse:
    """Store an encrypted OpenAI API key for this user."""
    settings_obj = await _get_or_create_settings(current_user.id, db)

    try:
        settings_obj.encrypted_openai_key = encrypt_api_key(body.openai_api_key)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Encryption configuration error: {exc}",
        )

    settings_obj.preferred_model = body.preferred_model
    settings_obj.use_platform_key = body.use_platform_key

    await db.commit()
    await db.refresh(settings_obj)
    return SettingsResponse.from_orm_with_key_check(settings_obj)


@router.delete("/api-key", response_model=SettingsResponse)
async def delete_api_key(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> SettingsResponse:
    """Remove the stored OpenAI API key and revert to platform key."""
    settings_obj = await _get_or_create_settings(current_user.id, db)
    settings_obj.encrypted_openai_key = None
    settings_obj.use_platform_key = True

    await db.commit()
    await db.refresh(settings_obj)
    return SettingsResponse.from_orm_with_key_check(settings_obj)
