# Phase 8 — Security Hardening & Deployment

**Status: PENDING**

## Goal
Harden security, add production Docker configs, and prepare for cloud deployment.

## Tasks
- [ ] Add HTTPS / TLS termination (nginx reverse proxy)
- [ ] Add Content Security Policy headers
- [ ] Add HSTS header
- [ ] Set SameSite=Strict on cookies in production
- [ ] Add file upload virus scanning (optional: ClamAV)
- [ ] Audit all SQL queries for injection risk
- [ ] Add API key rotation endpoint
- [ ] Write production docker-compose.prod.yml
- [ ] Configure nginx.conf for backend proxy + frontend static
- [ ] Add PostgreSQL connection pooling (PgBouncer)
- [ ] Add secrets management (.env → Docker Secrets or Vault)
- [ ] Write deployment runbook

## Files to Create/Modify
- `nginx.conf`
- `docker-compose.prod.yml`
- `backend/app/main.py` — Security headers middleware
- `backend/app/core/config.py` — Production settings

## Completion Checklist
- [ ] HTTPS works with self-signed cert (or Let's Encrypt)
- [ ] All cookies are Secure in production
- [ ] CSP headers present in all responses
- [ ] No sensitive data in application logs
- [ ] Encrypted API keys cannot be decrypted without ENCRYPTION_KEY
- [ ] Rate limiting blocks abuse
- [ ] Production compose starts cleanly
