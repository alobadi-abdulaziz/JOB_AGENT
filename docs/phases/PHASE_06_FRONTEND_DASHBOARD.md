# Phase 6 — Frontend Dashboard

**Status: PENDING**

## Goal
Build the complete Next.js frontend with all pages, components, and API integration.

## Tasks
- [ ] Implement login and register pages with form validation
- [ ] Implement auth flow (cookie-based, no localStorage)
- [ ] Implement CV upload page with drag-and-drop
- [ ] Implement tailor page (job description input + real-time status)
- [ ] Implement result page (match score, keywords, edit table, download)
- [ ] Implement history page (paginated job list)
- [ ] Implement settings page (API key management)
- [ ] Wire all TanStack Query hooks to real backend
- [ ] Implement Zustand stores (authStore, tailorStore)
- [ ] Add loading states and error handling throughout
- [ ] Polish UI with Tailwind + shadcn/ui components

## Files to Modify
- All `frontend/src/app/**` pages
- All `frontend/src/components/**` components
- `frontend/src/hooks/**`
- `frontend/src/stores/**`
- `frontend/src/lib/api.ts`

## Completion Checklist
- [ ] Register → Login → Dashboard flow works end-to-end
- [ ] CV upload shows parsed profile after upload
- [ ] Tailor page polls status until complete
- [ ] Result page shows match score, keywords, edits table
- [ ] Download button triggers file download
- [ ] History shows past jobs with status badges
- [ ] Settings page saves/deletes API key
- [ ] Responsive on mobile (375px+)
- [ ] All forms validate before submission
- [ ] 401 responses redirect to login
