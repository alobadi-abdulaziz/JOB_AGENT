# Phase 3 — CV Upload & Extraction

**Status: PENDING**

## Goal
Implement CV DOCX upload, MinIO storage, and dynamic python-docx parsing that extracts all CV sections into structured JSON.

## Tasks
- [ ] Implement POST /api/v1/profile/upload-cv
  - Validate DOCX MIME type
  - Enforce MAX_FILE_SIZE_MB limit
  - Upload to MinIO via StorageService
  - Parse with CVExtractor
  - Save profile to database
- [ ] Implement GET /api/v1/profile/ — return CVProfileResponse
- [ ] Implement PUT /api/v1/profile/ — update profile fields
- [ ] Implement DELETE /api/v1/profile/ — delete profile + MinIO file
- [ ] Complete CVExtractor service
  - Detect sections dynamically by Heading 1/2 styles
  - Extract bullets, paragraphs, tables per section
  - Return normalized JSON structure
- [ ] Complete StorageService methods
  - upload_file, download_file, delete_file, get_presigned_url
  - Auto-create bucket if not exists

## Files to Modify
- `backend/app/api/v1/profile.py`
- `backend/app/services/cv_extractor.py`
- `backend/app/services/storage_service.py`

## Completion Checklist
- [ ] Upload endpoint accepts .docx files under size limit
- [ ] Rejects non-DOCX files with 422
- [ ] Rejects oversized files with 413
- [ ] CVExtractor correctly identifies all sections in sample CVs
- [ ] Storage key saved to profile record
- [ ] GET /profile returns parsed cv_data JSON
- [ ] File visible in MinIO console after upload
