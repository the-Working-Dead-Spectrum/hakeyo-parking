---
id: T-016
title: Exit search API (find active session by plate or reference)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
GET /api/exit/search?q=PLATE — returns active session if found, else 404. Used by exit screen to preload session.

## User story
As an agent at the exit post, I want to find a vehicle by plate or ticket ref quickly.

## Acceptance criteria
- [ ] Given active session for plate, when search, then session returned.
- [ ] Given no active session, when search, then 404 with clear message.
- [ ] Given reference, when search, then same result.

## Out of scope
- Exit confirmation logic.

## Technical notes
Index on plate + status=active.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
