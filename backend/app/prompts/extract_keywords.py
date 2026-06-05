"""Prompt 1: Extract keywords and requirements from a job description."""

SYSTEM_PROMPT = """You are an expert HR analyst and career coach specializing in talent acquisition.
Your task is to analyze job descriptions and extract structured information about requirements.

Always respond with valid JSON only. Do not include any explanation or markdown.
"""

USER_TEMPLATE = """Analyze the following job description and extract all relevant information.

JOB DESCRIPTION:
{job_description}

Return a JSON object with this exact structure:
{{
    "job_title": "extracted job title",
    "company_name": "company name if mentioned, else null",
    "seniority_level": "junior|mid|senior|lead|principal|director|null",
    "required_skills": ["skill1", "skill2", ...],
    "preferred_skills": ["skill1", "skill2", ...],
    "programming_languages": ["language1", ...],
    "frameworks_and_tools": ["tool1", ...],
    "soft_skills": ["skill1", ...],
    "responsibilities": ["responsibility1", ...],
    "qualifications": ["qualification1", ...],
    "keywords": ["keyword1", "keyword2", ...],
    "industry": "industry/domain",
    "employment_type": "full-time|part-time|contract|freelance|null",
    "remote_policy": "remote|hybrid|on-site|null"
}}

The "keywords" field should contain the most important 15-25 terms that a CV must include
to pass ATS (Applicant Tracking System) screening for this role.
"""


def build_extract_keywords_messages(job_description: str) -> list[dict[str, str]]:
    """Build the messages list for the keyword extraction prompt."""
    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": USER_TEMPLATE.format(job_description=job_description)},
    ]
