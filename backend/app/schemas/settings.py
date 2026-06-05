from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field


class SettingsResponse(BaseModel):
    id: UUID
    user_id: UUID
    has_openai_key: bool
    use_platform_key: bool
    preferred_model: str
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_with_key_check(cls, settings_obj) -> "SettingsResponse":
        return cls(
            id=settings_obj.id,
            user_id=settings_obj.user_id,
            has_openai_key=settings_obj.encrypted_openai_key is not None,
            use_platform_key=settings_obj.use_platform_key,
            preferred_model=settings_obj.preferred_model,
            created_at=settings_obj.created_at,
            updated_at=settings_obj.updated_at,
        )


class APIKeyUpdate(BaseModel):
    openai_api_key: str = Field(min_length=20, max_length=200)
    preferred_model: str = Field(default="gpt-4o-mini", max_length=100)
    use_platform_key: bool = False
