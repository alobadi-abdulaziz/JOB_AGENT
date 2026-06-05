from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import RedirectResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.models import EditLog, Job, JobStatus, Profile, User
from app.schemas.tailor import (
    EditLogResponse,
    GenerateRequest,
    JobAnalysisRequest,
    JobAnalysisResponse,
    JobStatusResponse,
)
from app.services.storage_service import StorageService
from app.workers.tasks import generate_tailored_cv

router = APIRouter()
storage = StorageService()


@router.post("/analyze", response_model=JobAnalysisResponse, status_code=status.HTTP_202_ACCEPTED)
async def analyze_job(
    request: JobAnalysisRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> JobAnalysisResponse:
    """Submit a job description for analysis. Returns job_id immediately; processing is async."""
    # Ensure user has a CV profile
    profile_result = await db.execute(
        select(Profile).where(Profile.user_id == current_user.id)
    )
    profile = profile_result.scalar_one_or_none()
    if profile is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please upload a CV before analyzing a job description",
        )

    # Create job record
    job = Job(
        user_id=current_user.id,
        job_description=request.job_description,
        input_cv_key=profile.storage_key,
        status=JobStatus.pending,
    )
    db.add(job)
    await db.commit()
    await db.refresh(job)

    # Dispatch Celery task
    generate_tailored_cv.delay(str(job.id))

    return JobAnalysisResponse(job_id=job.id, status=job.status)


@router.post("/{job_id}/generate", response_model=JobStatusResponse)
async def generate_cv(
    job_id: UUID,
    request: GenerateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> JobStatusResponse:
    """Trigger DOCX generation for an analyzed job."""
    job = await _get_user_job(job_id, current_user.id, db)

    if job.status not in (JobStatus.analyzed, JobStatus.edits_ready if hasattr(JobStatus, 'edits_ready') else JobStatus.analyzed):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Job must be in 'analyzed' status to generate. Current: {job.status}",
        )

    job.status = JobStatus.generating
    await db.commit()
    await db.refresh(job)

    # Re-dispatch task to proceed to generation phase
    generate_tailored_cv.apply_async(
        args=[str(job.id)],
        kwargs={"phase": "generate"},
    )

    return JobStatusResponse.model_validate(job)


@router.get("/history", response_model=list[JobStatusResponse])
async def get_history(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[JobStatusResponse]:
    """Return paginated list of the user's past jobs."""
    offset = (page - 1) * page_size
    result = await db.execute(
        select(Job)
        .where(Job.user_id == current_user.id)
        .order_by(Job.created_at.desc())
        .offset(offset)
        .limit(page_size)
    )
    jobs = result.scalars().all()
    return [JobStatusResponse.model_validate(j) for j in jobs]


@router.get("/{job_id}/status", response_model=JobStatusResponse)
async def get_job_status(
    job_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> JobStatusResponse:
    """Poll the current status and results of a job."""
    job = await _get_user_job(job_id, current_user.id, db)
    return JobStatusResponse.model_validate(job)


@router.get("/{job_id}/download")
async def download_cv(
    job_id: UUID,
    format: str = Query(default="docx", pattern="^(docx|pdf)$"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a presigned download URL for the tailored CV."""
    job = await _get_user_job(job_id, current_user.id, db)

    if job.status != JobStatus.completed:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="CV generation is not complete yet",
        )

    if format == "pdf" and job.output_pdf_key:
        key = job.output_pdf_key
    elif format == "docx" and job.output_docx_key:
        key = job.output_docx_key
    else:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No {format.upper()} output available for this job",
        )

    url = await storage.get_presigned_url(key, expires_seconds=3600)
    return RedirectResponse(url=url, status_code=status.HTTP_302_FOUND)


@router.get("/{job_id}/edits", response_model=list[EditLogResponse])
async def get_job_edits(
    job_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[EditLogResponse]:
    """Return all AI-suggested edits for a job."""
    job = await _get_user_job(job_id, current_user.id, db)

    result = await db.execute(
        select(EditLog)
        .where(EditLog.job_id == job.id)
        .order_by(EditLog.priority.asc(), EditLog.created_at.asc())
    )
    edits = result.scalars().all()
    return [EditLogResponse.model_validate(e) for e in edits]


async def _get_user_job(job_id: UUID, user_id: UUID, db: AsyncSession) -> Job:
    """Fetch a job by ID, ensuring it belongs to the given user."""
    result = await db.execute(
        select(Job).where(Job.id == job_id, Job.user_id == user_id)
    )
    job = result.scalar_one_or_none()
    if job is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found",
        )
    return job
