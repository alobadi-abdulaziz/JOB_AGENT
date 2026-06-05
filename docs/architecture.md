# JOB_AGENT — Architecture Documentation

## System Overview

JOB_AGENT is a multi-tier SaaS application built with a clean separation between frontend, backend, and infrastructure services. The system is designed to be stateless at the application layer, with all state managed in PostgreSQL, Redis, and MinIO.

---

## Component Diagram

```
                          ┌─────────────────────────────────────────────┐
                          │              User Browser                    │
                          └───────────────────┬─────────────────────────┘
                                              │ HTTPS
                          ┌───────────────────▼─────────────────────────┐
                          │           Next.js 15 Frontend                │
                          │           (Port 3000)                        │
                          │                                              │
                          │  ┌─────────────┐  ┌──────────────────────┐  │
                          │  │  App Router  │  │  TanStack Query      │  │
                          │  │  Pages       │  │  (Server state)      │  │
                          │  └─────────────┘  └──────────────────────┘  │
                          │  ┌─────────────┐  ┌──────────────────────┐  │
                          │  │  Zustand     │  │  React Hook Form     │  │
                          │  │  (UI state)  │  │  + Zod validation    │  │
                          │  └─────────────┘  └──────────────────────┘  │
                          └───────────────────┬─────────────────────────┘
                                              │ REST API (HTTP/JSON)
                                              │ Cookies (JWT auth)
                          ┌───────────────────▼─────────────────────────┐
                          │           FastAPI Backend                    │
                          │           (Port 8000)                        │
                          │                                              │
                          │  ┌─────────────────────────────────────┐    │
                          │  │              API Layer               │    │
                          │  │  /api/v1/auth  /api/v1/profile      │    │
                          │  │  /api/v1/tailor  /api/v1/settings   │    │
                          │  └──────────────┬──────────────────────┘    │
                          │                 │                            │
                          │  ┌──────────────▼──────────────────────┐    │
                          │  │           Service Layer              │    │
                          │  │  AIService  CVExtractor  CVTailorer  │    │
                          │  │  StorageService  PDFExporter         │    │
                          │  └──────────────┬──────────────────────┘    │
                          │                 │                            │
                          │  ┌──────────────▼──────────────────────┐    │
                          │  │           Data Layer                 │    │
                          │  │  SQLAlchemy (async)  Alembic         │    │
                          │  └─────────────────────────────────────┘    │
                          └───┬───────────┬──────────────┬──────────────┘
                              │           │              │
              ┌───────────────▼─┐  ┌──────▼──────┐  ┌───▼──────────────┐
              │   PostgreSQL     │  │    Redis     │  │     MinIO        │
              │   (Port 5432)    │  │  (Port 6379) │  │  (Port 9000)     │
              │                  │  │              │  │                  │
              │  Users           │  │  Celery      │  │  CV files        │
              │  Profiles        │  │  broker      │  │  (DOCX/PDF)      │
              │  Jobs            │  │  Result      │  │                  │
              │  EditLogs        │  │  backend     │  │                  │
              │  UserSettings    │  │              │  │                  │
              └──────────────────┘  └─────────────┘  └──────────────────┘
                                           │
                          ┌────────────────▼────────────────────────────┐
                          │           Celery Worker                      │
                          │                                              │
                          │  generate_tailored_cv task                  │
                          │  - Calls AI service (3 prompts)             │
                          │  - Applies edits to DOCX                    │
                          │  - Exports PDF via LibreOffice              │
                          │  - Uploads result to MinIO                  │
                          │  - Updates job status in PostgreSQL         │
                          └──────────────────────────────────────────────┘
                                           │
                          ┌────────────────▼────────────────────────────┐
                          │           OpenAI API                         │
                          │  (GPT-4o-mini or user-provided key)          │
                          └──────────────────────────────────────────────┘
```

---

## Data Flow: CV Upload & Extraction

```
User uploads DOCX
       │
       ▼
FastAPI receives multipart/form-data
       │
       ▼
Validate file type + size
       │
       ▼
StorageService.upload_file() → MinIO
       │ returns storage_key
       ▼
CVExtractor.extract(docx_bytes)
       │ python-docx reads document
       │ Dynamically detects sections by heading style
       │ Extracts paragraphs, lists, tables per section
       ▼
Profile.cv_data = structured JSON
Profile saved to PostgreSQL
       │
       ▼
Return CVProfileResponse to frontend
```

---

## Data Flow: AI Analysis & Matching

```
User submits job description text
       │
       ▼
POST /api/v1/tailor/analyze
       │
       ▼
Job record created (status=pending)
       │
       ▼
Celery task dispatched: generate_tailored_cv(job_id)
       │
       ▼
[Celery Worker]
       │
       ▼
PROMPT 1: extract_keywords
  Input:  job description text
  Output: { required_skills, preferred_skills, responsibilities,
            qualifications, keywords[], seniority_level }
       │
       ▼
PROMPT 2: match_and_score
  Input:  extracted keywords + CV profile JSON
  Output: { match_score: 0-100, matched_keywords[], missing_keywords[],
            gap_analysis, recommendations[] }
       │
       ▼
Job.analysis_result saved to PostgreSQL
Job.status = "analyzed"
       │
       ▼
PROMPT 3: generate_final_edits
  Input:  keywords + CV profile + gap analysis
  Output: { edits: [{ section, original_text, proposed_text,
                       reason, priority }] }
       │
       ▼
EditLog records saved to PostgreSQL
Job.status = "edits_ready"
       │
       ▼
Frontend polls GET /api/v1/tailor/{job_id}/status
```

---

## Data Flow: CV Generation & Download

```
User clicks "Generate Tailored CV"
       │
       ▼
POST /api/v1/tailor/{job_id}/generate
       │
       ▼
[Celery Worker]
       │
       ▼
Download original DOCX from MinIO
       │
       ▼
CVTailorer.apply_edits(docx, edit_logs)
  - Finds each original_text in document
  - Replaces with proposed_text
  - Preserves paragraph style, font, size
       │
       ▼
Save tailored DOCX to MinIO
       │
       ▼
PDFExporter.export(docx_path)
  - Writes DOCX to temp file
  - Calls: libreoffice --headless --convert-to pdf
  - Reads output PDF bytes
       │
       ▼
Save PDF to MinIO
       │
       ▼
Job.output_docx_key + Job.output_pdf_key saved
Job.status = "completed"
       │
       ▼
GET /api/v1/tailor/{job_id}/download
  Returns presigned MinIO URL (1 hour expiry)
```

---

## Database Schema

```
users
  id (UUID PK)
  email (unique, indexed)
  hashed_password
  full_name
  is_active
  created_at / updated_at

user_settings
  id (UUID PK)
  user_id (FK → users, unique)
  encrypted_openai_key (nullable)
  use_platform_key (boolean)
  preferred_model
  created_at / updated_at

profiles
  id (UUID PK)
  user_id (FK → users, unique)
  cv_data (JSONB) — structured CV sections
  original_filename
  storage_key — MinIO path to original DOCX
  created_at / updated_at

jobs
  id (UUID PK)
  user_id (FK → users, indexed)
  job_description (TEXT)
  analysis_result (JSONB) — match score, keywords
  status (enum: pending/analyzing/analyzed/generating/completed/failed)
  input_cv_key — MinIO path
  output_docx_key — MinIO path (nullable)
  output_pdf_key — MinIO path (nullable)
  error_message (nullable)
  created_at / updated_at

edit_logs
  id (UUID PK)
  job_id (FK → jobs, indexed)
  section_name
  original_text (TEXT)
  proposed_text (TEXT)
  reason (TEXT)
  priority (integer 1-3)
  applied (boolean)
  created_at
```

---

## Technology Decisions

| Concern | Choice | Reason |
|---------|--------|--------|
| API Framework | FastAPI | Async-native, automatic OpenAPI docs, Pydantic v2 integration |
| ORM | SQLAlchemy 2.0 async | Industry standard, async support, type-safe |
| Database | PostgreSQL 16 | JSONB for CV data, reliable, ACID |
| Job Queue | Celery + Redis | Proven, retries, monitoring, fits Python ecosystem |
| File Storage | MinIO (S3-compatible) | Self-hostable, production can switch to real S3 |
| AI | OpenAI GPT-4o-mini | Cost-effective, structured output support |
| CV Parsing | python-docx | Direct DOCX manipulation without format loss |
| PDF Export | LibreOffice headless | Best fidelity DOCX→PDF conversion |
| Auth | JWT + httpOnly cookies | XSS-safe, no localStorage exposure |
| Frontend | Next.js 15 App Router | RSC support, excellent DX, Vercel-ready |
| State | TanStack Query + Zustand | Server state vs UI state separation |
| Validation | Zod + React Hook Form | End-to-end type safety |
| Encryption | Fernet (cryptography) | Symmetric encryption for user API keys |

---

## Security Architecture

- Passwords hashed with bcrypt (passlib)
- JWT tokens stored in httpOnly, Secure, SameSite=Lax cookies
- User OpenAI API keys encrypted with Fernet before database storage
- Rate limiting via slowapi (10 AI calls/hour per user by default)
- File uploads validated by MIME type and size
- All DB queries use parameterized statements (SQLAlchemy ORM)
- CORS restricted to known frontend origins
