"""Prompt 2: Match CV content against job keywords and compute a score."""
import json
from typing import Any

SYSTEM_PROMPT = """You are an expert ATS (Applicant Tracking System) analyst and career coach.
Your task is to evaluate how well a candidate's CV matches a job description.

Provide an objective, detailed analysis. Score ruthlessly — most CVs score 40-70.
A score of 80+ means truly exceptional match.

Always respond with valid JSON only. Do not include any explanation or markdown.
"""

USER_TEMPLATE = """Compare the candidate's CV against the job requirements below.

JOB REQUIREMENTS (extracted keywords):
{keywords_json}

CANDIDATE CV DATA:
{cv_json}

Return a JSON object with this exact structure:
{{
    "match_score": <integer 0-100>,
    "matched_keywords": ["keyword1", ...],
    "missing_keywords": ["keyword1", ...],
    "partially_matched": ["keyword1", ...],
    "section_scores": {{
        "skills": <0-100>,
        "experience": <0-100>,
        "education": <0-100>,
        "overall_presentation": <0-100>
    }},
    "strengths": ["strength1", "strength2", ...],
    "weaknesses": ["weakness1", "weakness2", ...],
    "gap_analysis": "2-3 sentence analysis of the most critical gaps",
    "recommendations": ["actionable recommendation1", ...]
}}

Scoring guide:
- matched_keywords: keywords explicitly found in the CV
- missing_keywords: required keywords completely absent from CV
- partially_matched: keywords implied but not explicitly stated
- match_score: weighted average considering required vs preferred skills
"""


def build_match_score_messages(
    keywords: dict[str, Any], cv_data: dict[str, Any]
) -> list[dict[str, str]]:
    """Build the messages list for the match scoring prompt."""
    # Trim cv_data to avoid token limits — send only sections text
    cv_summary = {
        "sections": [
            {
                "heading": s.get("heading"),
                "content": s.get("content", [])[:20],  # Max 20 items per section
            }
            for s in cv_data.get("sections", [])
        ],
        "raw_text_excerpt": cv_data.get("raw_text", "")[:3000],
    }

    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": USER_TEMPLATE.format(
                keywords_json=json.dumps(keywords, indent=2),
                cv_json=json.dumps(cv_summary, indent=2),
            ),
        },
    ]
