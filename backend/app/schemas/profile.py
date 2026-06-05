from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel


class CVSection(BaseModel):
    heading: str
    content: list[str]
    raw_text: str


class CVProfileResponse(BaseModel):
    id: UUID
    user_id: UUID
    cv_data: dict[str, Any] | None
    original_filename: str | None
    storage_key: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ProfileUpdate(BaseModel):
    cv_data: dict[str, Any] | None = None
    full_name: str | None = None
