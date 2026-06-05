import asyncio
import uuid
from typing import Any

import structlog
from celery import Celery
from celery.utils.log import get_task_logger

from app.core.config import settings

logger = structlog.get_logger()
task_logger = get_task_logger(__name__)

# ── Celery app ────────────────────────────────────────────────────────────────
celery_app = Celery(
    "job_agent",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_acks_late=True,
    worker_prefetch_multiplier=1,
    task_routes={
        "app.workers.tasks.generate_tailored_cv": {"queue": "cv_generation"},
    },
)

# Expose as `generate_tailored_cv` for import in API routes
celery = celery_app


def _run_async(coro) -> Any:
    """Run an async coroutine from a sync Celery task."""
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


@celery_app.task(
    bind=True,
    name="app.workers.tasks.generate_tailored_cv",
    max_retries=3,
    default_retry_delay=30,
    autoretry_for=(Exception,),
    retry_backoff=True,
    retry_backoff_max=120,
    time_limit=300,  # 5 minute hard limit
    soft_time_limit=240,
)
def generate_tailored_cv(self, job_id: str, phase: str = "analyze") -> dict[str, Any]:
    """Celery task: run the full AI pipeline for a CV tailoring job.

    Phases:
        "analyze" — Steps 1 (extract keywords) + 2 (match score) + 3 (generate edits)
        "generate" — Apply edits to DOCX and export PDF
    """
    task_logger.info(f"Starting task for job_id={job_id}, phase={phase}")

    try:
        result = _run_async(_process_job(job_id, phase))
        task_logger.info(f"Task completed for job_id={job_id}")
        return result
    except Exception as exc:
        task_logger.error(f"Task failed for job_id={job_id}: {exc}", exc_info=True)
        _run_async(_mark_job_failed(job_id, str(exc)))
        raise self.retry(exc=exc)


async def _process_job(job_id: str, phase: str) -> dict[str, Any]:
    """Async implementation of the CV processing pipeline."""
    from sqlalchemy import select

    from app.core.database import AsyncSessionLocal
    from app.models.models import EditLog, Job, JobStatus, Profile, UserSettings
    from app.services.ai_service import OpenAIService
    from app.services.cv_tailorer import CVTailorer
    from app.services.pdf_exporter import PDFExporter
    from app.services.storage_service import StorageService

    async with AsyncSessionLocal() as db:
        # Load job
        result = await db.execute(select(Job).where(Job.id == uuid.UUID(job_id)))
        job = result.scalar_one_or_none()
        if job is None:
            raise ValueError(f"Job {job_id} not found")

        # Load user settings for AI service
        settings_result = await db.execute(
            select(UserSettings).where(UserSettings.user_id == job.user_id)
        )
        user_settings = settings_result.scalar_one_or_none()

        # Load CV profile
        profile_result = await db.execute(
            select(Profile).where(Profile.user_id == job.user_id)
        )
        profile = profile_result.scalar_one_or_none()
        if profile is None:
            raise ValueError(f"No profile found for user {job.user_id}")

        ai_service = (
            OpenAIService.from_user_settings(user_settings)
            if user_settings
            else OpenAIService()
        )

        if phase == "analyze":
            # Step 1: Extract keywords
            job.status = JobStatus.analyzing
            await db.commit()

            keywords = await ai_service.extract_job_keywords(job.job_description)

            # Step 2: Match and score
            match_result = await ai_service.match_and_score(
                keywords, profile.cv_data or {}
            )

            # Step 3: Generate edits
            edits_result = await ai_service.generate_final_edits(
                keywords, profile.cv_data or {}, match_result
            )

            # Save analysis result
            job.analysis_result = {
                "keywords": keywords,
                "match": match_result,
                "edits_summary": edits_result.get("summary"),
                "estimated_score_after_edits": edits_result.get("estimated_score_after_edits"),
            }

            # Save individual edit logs
            for edit in edits_result.get("edits", []):
                edit_log = EditLog(
                    job_id=job.id,
                    section_name=edit.get("section_name", "Unknown"),
                    original_text=edit.get("original_text", ""),
                    proposed_text=edit.get("proposed_text", ""),
                    reason=edit.get("reason", ""),
                    priority=edit.get("priority", 2),
                    applied=False,
                )
                db.add(edit_log)

            job.status = JobStatus.analyzed
            await db.commit()

            return {"status": "analyzed", "job_id": job_id}

        elif phase == "generate":
            # Load edit logs
            edits_result = await db.execute(
                select(EditLog).where(EditLog.job_id == job.id)
            )
            edit_logs = edits_result.scalars().all()

            edits = [
                {
                    "section_name": e.section_name,
                    "original_text": e.original_text,
                    "proposed_text": e.proposed_text,
                }
                for e in edit_logs
            ]

            # Apply edits to DOCX
            tailorer = CVTailorer()
            output_docx_key = f"output/{job.user_id}/{job.id}/tailored.docx"
            await tailorer.apply_edits(
                input_cv_key=job.input_cv_key,
                edits=edits,
                output_key=output_docx_key,
            )

            # Export to PDF
            storage = StorageService()
            docx_bytes = await storage.download_file(output_docx_key)

            pdf_exporter = PDFExporter()
            pdf_bytes = pdf_exporter.export(docx_bytes)

            output_pdf_key = f"output/{job.user_id}/{job.id}/tailored.pdf"
            await storage.upload_bytes(
                key=output_pdf_key,
                data=pdf_bytes,
                content_type="application/pdf",
            )

            # Mark edit logs as applied
            for edit_log in edit_logs:
                edit_log.applied = True

            job.output_docx_key = output_docx_key
            job.output_pdf_key = output_pdf_key
            job.status = JobStatus.completed
            await db.commit()

            return {"status": "completed", "job_id": job_id}

    return {"status": "unknown_phase", "job_id": job_id}


async def _mark_job_failed(job_id: str, error_message: str) -> None:
    """Mark a job as failed in the database."""
    from sqlalchemy import select

    from app.core.database import AsyncSessionLocal
    from app.models.models import Job, JobStatus

    try:
        async with AsyncSessionLocal() as db:
            result = await db.execute(select(Job).where(Job.id == uuid.UUID(job_id)))
            job = result.scalar_one_or_none()
            if job:
                job.status = JobStatus.failed
                job.error_message = error_message[:1000]
                await db.commit()
    except Exception as exc:
        task_logger.error(f"Failed to mark job {job_id} as failed: {exc}")
