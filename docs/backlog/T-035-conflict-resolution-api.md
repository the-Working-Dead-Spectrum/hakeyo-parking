---
id: T-035
title: Conflict resolution API (supervisor: list conflicts, choose winner, merge or discard)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
GET /api/sync/conflicts — list CONFLICT records. POST /api/sync/conflicts/:id/resolve — body: action (accept_local | accept_server | merge), merged_data. Audit log entry. Only supervisor/admin.

## User story
As a supervisor, I want to resolve sync conflicts so data stays consistent.

## Acceptance criteria
- [ ] Given conflict list, when opened, then shows local vs server data diff.
- [ ] Given accept_local, when resolved, then server updated with local data.
- [ ] Given accept_server, when resolved, then local replaced with server data.
- [ ] Given merge, when resolved, then combined data applied.

## Out of scope
- Automatic resolution.

## Technical notes
Conflict types: duplicate entry (same plate), double exit, payment mismatch.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
