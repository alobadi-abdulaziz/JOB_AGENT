# Phase 2 — Backend Auth & Database

**Status: PENDING**

## Goal
Implement fully working user registration, login, JWT auth with httpOnly cookies, and all database models with migrations.

## Tasks
- [ ] Implement POST /api/v1/auth/register (create user, return JWT cookie)
- [ ] Implement POST /api/v1/auth/login (verify password, set cookie)
- [ ] Implement GET /api/v1/auth/me (return current user from JWT)
- [ ] Implement POST /api/v1/auth/logout (clear cookie)
- [ ] Write and run initial Alembic migration
- [ ] Test all auth flows end-to-end
- [ ] Add rate limiting to auth endpoints
- [ ] Write integration tests for auth

## Files to Modify
- `backend/app/api/v1/auth.py` — Add real implementation
- `backend/app/core/security.py` — Verify JWT + bcrypt logic
- `backend/app/core/dependencies.py` — Verify get_current_user
- `backend/alembic/versions/` — Run autogenerate

## Completion Checklist
- [ ] User can register with email + password
- [ ] User can login and receive httpOnly JWT cookie
- [ ] Protected routes return 401 without valid cookie
- [ ] GET /api/v1/auth/me returns user data when authenticated
- [ ] Duplicate email registration returns 409
- [ ] Wrong password returns 401
- [ ] All migrations applied cleanly
