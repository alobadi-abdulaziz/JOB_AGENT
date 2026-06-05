from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field

from app.models.models import JobStatus


class JobAnalysisRequest(BaseModel):
    job_description: str = Field(min_length=50, max_length=10000)


class KeywordMatch(BaseModel):
    keyword: str
    matched: bool
    context: str | None = None


class MatchResult(BaseModel):
    match_score: int = Field(ge=0, le=100)
    matched_keywords: list[str]
    missing_keywords: list[str]
    gap_analysis: str
    recommendations: list[str]


class JobAnalysisResponse(BaseModel):
    job_id: UUID
    status: JobStatus
    message: str = "Analysis queued successfully"


class GenerateRequest(BaseModel):
    apply_all_edits: bool = True
    selected_edit_ids: list[UUID] | None = None


class JobStatusResponse(BaseModel):
    id: UUID
    status: JobStatus
    analysis_result: dict[str, Any] | None
    output_docx_key: str | None
    output_pdf_key: str | None
    error_message: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class EditLogResponse(BaseModel):
    id: UUID
    job_id: UUID
    section_name: str
    original_text: str
    proposed_text: str
    reason: str
    priority: int
    applied: bool
    created_at: datetime

    model_config = {"from_attributes": True}
