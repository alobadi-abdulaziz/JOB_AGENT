# Phase 7 — Async Jobs & Structured Logging

**Status: PENDING**

## Goal
Harden the async job pipeline with proper retries, dead-letter handling, and structured logging throughout.

## Tasks
- [ ] Add structlog structured logging to all services
- [ ] Add request ID middleware to FastAPI
- [ ] Log all AI API calls with latency and token counts
- [ ] Add Celery task retry with exponential backoff (max 3 retries)
- [ ] Handle OpenAI rate limit errors gracefully
- [ ] Add job timeout (max 5 minutes per job)
- [ ] Add Celery flower for task monitoring (add to docker-compose)
- [ ] Add WebSocket or SSE endpoint for real-time status push
- [ ] Log all errors with stack traces to structlog

## Files to Modify
- `backend/app/main.py` — Add request ID middleware
- `backend/app/workers/tasks.py` — Retry logic, timeout
- `backend/app/services/ai_service.py` — Structured logging
- `backend/app/services/*.py` — Add logging
- `docker-compose.yml` — Add flower service

## Completion Checklist
- [ ] All log lines include request_id, user_id, timestamp
- [ ] Celery retries failed tasks up to 3 times
- [ ] AI rate limit errors trigger retry with backoff
- [ ] Job timeout kills stuck tasks
- [ ] Flower dashboard accessible at :5555
- [ ] Log level configurable via ENVIRONMENT variable
