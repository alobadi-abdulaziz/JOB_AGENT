# JOB_AGENT — CV Tailoring SaaS

JOB_AGENT is an AI-powered SaaS platform that automatically tailors your CV/resume to match specific job descriptions. Upload your DOCX CV once, paste a job description, and receive a professionally tailored version in seconds — complete with keyword matching scores, gap analysis, and tracked changes.

---

## Architecture Overview

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Next.js 15    │────▶│  FastAPI Backend  │────▶│   PostgreSQL    │
│   (Frontend)    │     │   (Port 8000)     │     │   (Port 5432)   │
│   Port 3000     │     └──────────────────┘     └─────────────────┘
└─────────────────┘              │
                                 ├──────────────────▶ Redis (6379)
                                 ├──────────────────▶ MinIO (9000)
                                 └──────────────────▶ OpenAI API
                                          │
                                 ┌────────▼─────────┐
                                 │  Celery Worker   │
                                 │ (Async CV Jobs)  │
                                 └──────────────────┘
```

**Tech Stack:**
- **Frontend:** Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zustand
- **Backend:** FastAPI, SQLAlchemy (async), Alembic, Pydantic v2
- **AI:** OpenAI GPT-4o-mini (or user's own API key)
- **Storage:** MinIO (S3-compatible) for CV files
- **Queue:** Celery + Redis for async job processing
- **Database:** PostgreSQL 16
- **Auth:** JWT in httpOnly cookies
- **CV Processing:** python-docx for DOCX parsing/editing, LibreOffice for PDF export

---

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Git

### 1. Clone and Configure

```bash
git clone <repo-url>
cd job_agent
cp .env.example .env
```

Edit `.env` and set:
- `SECRET_KEY` — generate with `openssl rand -hex 32`
- `ENCRYPTION_KEY` — generate with `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"`
- `OPENAI_API_KEY` — your OpenAI key (optional; users can provide their own)

### 2. Start All Services

```bash
docker compose up -d
```

Services will be available at:
| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |
| MinIO Console | http://localhost:9001 |

### 3. Run Database Migrations

```bash
docker compose exec backend alembic upgrade head
```

### 4. Create MinIO Bucket

```bash
docker compose exec backend python -c "
from app.services.storage_service import StorageService
import asyncio
s = StorageService()
asyncio.run(s.ensure_bucket())
"
```

---

## Development Setup (Without Docker)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Set environment variables
cp ../.env.example .env
# Edit .env with your local settings

# Run migrations
alembic upgrade head

# Start dev server
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
cp ../.env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:8000

npm run dev
```

### Celery Worker (separate terminal)

```bash
cd backend
celery -A app.workers.tasks worker --loglevel=info
```

---

## How It Works

1. **Upload CV** — User uploads their DOCX CV. The system parses it with python-docx and stores a structured JSON profile in the database.

2. **Paste Job Description** — User pastes the target job description.

3. **AI Analysis** (3-step pipeline):
   - **Step 1:** Extract keywords and requirements from the job description
   - **Step 2:** Match keywords against the CV profile, compute a match score (0–100)
   - **Step 3:** Generate specific edit suggestions to maximize the match score

4. **Review & Download** — User reviews the suggested edits, then downloads the tailored CV as DOCX or PDF.

---

## API Reference

Full interactive docs: http://localhost:8000/docs

Key endpoints:
- `POST /api/v1/auth/register` — Create account
- `POST /api/v1/auth/login` — Login (sets httpOnly cookie)
- `POST /api/v1/profile/upload-cv` — Upload DOCX CV
- `GET /api/v1/profile/` — Get parsed CV profile
- `POST /api/v1/tailor/analyze` — Analyze job description
- `POST /api/v1/tailor/{job_id}/generate` — Generate tailored CV
- `GET /api/v1/tailor/{job_id}/download` — Download result
- `GET /api/v1/tailor/history` — View past jobs

---

## Project Structure

```
job_agent/
├── backend/          # FastAPI application
│   ├── app/
│   │   ├── api/      # Route handlers
│   │   ├── core/     # Config, DB, security
│   │   ├── models/   # SQLAlchemy models
│   │   ├── schemas/  # Pydantic schemas
│   │   ├── services/ # Business logic
│   │   ├── prompts/  # AI prompt templates
│   │   └── workers/  # Celery tasks
│   └── alembic/      # DB migrations
├── frontend/         # Next.js application
│   └── src/
│       ├── app/      # App Router pages
│       ├── components/
│       ├── hooks/
│       ├── stores/
│       └── lib/
└── docs/             # Architecture & phase docs
```

---

## Environment Variables

See `.env.example` for all required variables with descriptions.

---

## License

MIT
