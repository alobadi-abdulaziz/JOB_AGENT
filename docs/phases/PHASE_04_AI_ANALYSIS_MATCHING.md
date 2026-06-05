# Phase 4 — AI Analysis & Keyword Matching

**Status: PENDING**

## Goal
Implement the 3-prompt AI pipeline: keyword extraction → match scoring → edit generation. Wire into Celery for async processing.

## Tasks
- [ ] Complete ai_service.py OpenAIService
  - Handle user's own key vs platform key
  - Implement extract_job_keywords()
  - Implement match_and_score()
  - Implement generate_final_edits()
  - Add tenacity retry logic
- [ ] Complete all 3 prompt templates (extract_keywords, match_score, generate_edits)
- [ ] Implement POST /api/v1/tailor/analyze
  - Create Job record
  - Dispatch Celery task
  - Return job_id immediately
- [ ] Implement GET /api/v1/tailor/{job_id}/status
- [ ] Complete Celery task in workers/tasks.py
  - Steps 1 + 2 of pipeline (extract + score)
  - Save analysis_result to Job
- [ ] Implement GET /api/v1/tailor/{job_id}/edits (after step 3)

## Files to Modify
- `backend/app/api/v1/tailor.py`
- `backend/app/services/ai_service.py`
- `backend/app/prompts/extract_keywords.py`
- `backend/app/prompts/match_score.py`
- `backend/app/prompts/generate_edits.py`
- `backend/app/workers/tasks.py`

## Completion Checklist
- [ ] POST /analyze creates job and returns job_id synchronously
- [ ] Celery worker picks up task within 2 seconds
- [ ] Job status transitions: pending → analyzing → analyzed → edits_ready
- [ ] analysis_result contains match_score (0-100)
- [ ] analysis_result contains matched_keywords and missing_keywords
- [ ] EditLog records created for each suggested edit
- [ ] GET /status endpoint reflects real-time status
- [ ] Failed jobs set status=failed with error_message
- [ ] Rate limiter blocks > 10 calls/hour per user
