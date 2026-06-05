# Phase 5 — DOCX Tailoring & Generation

**Status: PENDING**

## Goal
Implement CV tailoring (applying edits to DOCX) and PDF export via LibreOffice headless.

## Tasks
- [ ] Complete CVTailorer.apply_edits()
  - Download original DOCX from MinIO
  - Iterate paragraphs, match original_text
  - Replace with proposed_text preserving runs/formatting
  - Handle partial matches within runs
- [ ] Complete PDFExporter.export()
  - Write DOCX to temp file
  - Call subprocess: libreoffice --headless --convert-to pdf
  - Read output PDF, return bytes
  - Clean up temp files
- [ ] Implement POST /api/v1/tailor/{job_id}/generate
  - Dispatch generation Celery task
  - Update job status to "generating"
- [ ] Implement GET /api/v1/tailor/{job_id}/download
  - Generate presigned MinIO URL for DOCX or PDF
  - Respect format query param (?format=pdf or ?format=docx)
- [ ] Wire step 3 of Celery task (generate_edits → apply → export → upload)

## Files to Modify
- `backend/app/api/v1/tailor.py`
- `backend/app/services/cv_tailorer.py`
- `backend/app/services/pdf_exporter.py`
- `backend/app/workers/tasks.py`

## Completion Checklist
- [ ] apply_edits replaces text without breaking DOCX format
- [ ] Original formatting (bold, italic, font, size) preserved
- [ ] PDF export produces valid PDF file
- [ ] Download URL works for both DOCX and PDF
- [ ] Presigned URL expires after 1 hour
- [ ] Job status = "completed" after successful generation
- [ ] output_docx_key and output_pdf_key saved to Job record
