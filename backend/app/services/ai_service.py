import json
from abc import ABC, abstractmethod
from typing import Any

import structlog
from openai import AsyncOpenAI
from tenacity import (
    retry,
    retry_if_exception_type,
    stop_after_attempt,
    wait_exponential,
)

from app.core.config import settings
from app.core.security import decrypt_api_key
from app.prompts.extract_keywords import build_extract_keywords_messages
from app.prompts.generate_edits import build_generate_edits_messages
from app.prompts.match_score import build_match_score_messages

logger = structlog.get_logger()


class AIServiceBase(ABC):
    """Abstract base class for AI service implementations."""

    @abstractmethod
    async def extract_job_keywords(self, job_description: str) -> dict[str, Any]:
        """Step 1: Extract keywords and requirements from job description."""
        ...

    @abstractmethod
    async def match_and_score(
        self, keywords: dict[str, Any], cv_data: dict[str, Any]
    ) -> dict[str, Any]:
        """Step 2: Match keywords against CV and compute a match score."""
        ...

    @abstractmethod
    async def generate_final_edits(
        self,
        keywords: dict[str, Any],
        cv_data: dict[str, Any],
        match_result: dict[str, Any],
    ) -> dict[str, Any]:
        """Step 3: Generate specific text edits to improve the match score."""
        ...


class OpenAIService(AIServiceBase):
    """OpenAI-backed AI service. Supports both platform and user-owned API keys."""

    def __init__(self, api_key: str | None = None, model: str | None = None):
        effective_key = api_key or settings.OPENAI_API_KEY
        self._client = AsyncOpenAI(api_key=effective_key)
        self._model = model or settings.OPENAI_MODEL

    @classmethod
    def from_user_settings(cls, user_settings) -> "OpenAIService":
        """Construct an OpenAIService using the user's own key if available."""
        if not user_settings.use_platform_key and user_settings.encrypted_openai_key:
            decrypted_key = decrypt_api_key(user_settings.encrypted_openai_key)
            return cls(api_key=decrypted_key, model=user_settings.preferred_model)
        return cls(model=user_settings.preferred_model)

    @retry(
        retry=retry_if_exception_type(Exception),
        wait=wait_exponential(multiplier=1, min=2, max=30),
        stop=stop_after_attempt(3),
        reraise=True,
    )
    async def _chat_completion(
        self, messages: list[dict[str, str]], response_format: str = "json_object"
    ) -> dict[str, Any]:
        """Call the OpenAI chat completions API with automatic retries."""
        logger.info("Calling OpenAI API", model=self._model)
        response = await self._client.chat.completions.create(
            model=self._model,
            messages=messages,
            response_format={"type": response_format},
            temperature=0.2,
        )
        content = response.choices[0].message.content
        logger.info(
            "OpenAI API response received",
            tokens_used=response.usage.total_tokens if response.usage else None,
        )
        return json.loads(content)

    async def extract_job_keywords(self, job_description: str) -> dict[str, Any]:
        """Step 1: Extract structured keywords from a job description."""
        messages = build_extract_keywords_messages(job_description)
        result = await self._chat_completion(messages)
        logger.info("Keywords extracted", keyword_count=len(result.get("keywords", [])))
        return result

    async def match_and_score(
        self, keywords: dict[str, Any], cv_data: dict[str, Any]
    ) -> dict[str, Any]:
        """Step 2: Score the CV against extracted keywords."""
        messages = build_match_score_messages(keywords, cv_data)
        result = await self._chat_completion(messages)
        logger.info("Match score computed", score=result.get("match_score"))
        return result

    async def generate_final_edits(
        self,
        keywords: dict[str, Any],
        cv_data: dict[str, Any],
        match_result: dict[str, Any],
    ) -> dict[str, Any]:
        """Step 3: Generate specific edit suggestions for the CV."""
        messages = build_generate_edits_messages(keywords, cv_data, match_result)
        result = await self._chat_completion(messages)
        logger.info("Edits generated", edit_count=len(result.get("edits", [])))
        return result
