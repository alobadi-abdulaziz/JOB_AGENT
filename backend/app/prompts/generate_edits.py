"""Prompt 3: Generate specific edit suggestions to tailor the CV."""
import json
from typing import Any

SYSTEM_PROMPT = """You are an expert CV writer and career coach with 15+ years of experience.
Your task is to suggest specific, targeted text edits to improve a CV's match with a job description.

Rules:
1. Only suggest edits that are truthful extensions/rephrasing of existing content.
2. Never fabricate experience or skills the candidate doesn't have.
3. Focus on: stronger action verbs, ATS keyword inclusion, quantification, clarity.
4. Each edit must have a clear reason tied to the job requirements.
5. Prioritize edits: 1=critical (missing required keyword), 2=important, 3=nice-to-have.
6. Keep proposed text close in length to original (±30%).

Always respond with valid JSON only. Do not include any explanation or markdown.
"""

USER_TEMPLATE = """Generate specific text edits to improve this CV's match with the job requirements.

JOB KEYWORDS & REQUIREMENTS:
{keywords_json}

MATCH ANALYSIS:
{match_result_json}

CANDIDATE CV SECTIONS:
{cv_sections_json}

Return a JSON object with this exact structure:
{{
    "edits": [
        {{
            "section_name": "Experience",
            "original_text": "exact text from the CV to replace",
            "proposed_text": "improved replacement text",
            "reason": "why this edit improves the match (specific keyword or requirement)",
            "priority": 1
        }},
        ...
    ],
    "summary": "2-3 sentence summary of the main improvements made",
    "estimated_score_after_edits": <integer 0-100>
}}

Generate 5-12 high-impact edits. Focus on the missing_keywords from the match analysis.
The original_text must be an EXACT substring from the CV sections provided.
"""


def build_generate_edits_messages(
    keywords: dict[str, Any],
    cv_data: dict[str, Any],
    match_result: dict[str, Any],
) -> list[dict[str, str]]:
    """Build the messages list for the edit generation prompt."""
    # Build section summaries
    sections_summary = [
        {
            "heading": s.get("heading"),
            "content": s.get("content", []),
            "raw_text": s.get("raw_text", "")[:500],
        }
        for s in cv_data.get("sections", [])
    ]

    # Limit keywords to essentials
    essential_keywords = {
        "required_skills": keywords.get("required_skills", []),
        "preferred_skills": keywords.get("preferred_skills", []),
        "keywords": keywords.get("keywords", []),
        "responsibilities": keywords.get("responsibilities", [])[:5],
    }

    match_summary = {
        "match_score": match_result.get("match_score"),
        "missing_keywords": match_result.get("missing_keywords", []),
        "weaknesses": match_result.get("weaknesses", []),
        "gap_analysis": match_result.get("gap_analysis", ""),
    }

    return [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": USER_TEMPLATE.format(
                keywords_json=json.dumps(essential_keywords, indent=2),
                match_result_json=json.dumps(match_summary, indent=2),
                cv_sections_json=json.dumps(sections_summary, indent=2),
            ),
        },
    ]
