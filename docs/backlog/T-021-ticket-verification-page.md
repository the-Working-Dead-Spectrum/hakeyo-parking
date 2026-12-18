---
id: T-021
title: Public ticket verification page (GET /verify/:token)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
Unauthenticated page showing: ticket exists, number, plate, amount, date, status. No personal data. Token is unguessable (UUID v4 or nanoid).

## User story
As a vehicle owner, I want to verify my ticket is genuine by scanning the QR code.

## Acceptance criteria
- [ ] Given valid token, when page loaded, then ticket info displayed.
- [ ] Given invalid token, when page loaded, then 404/not found message.
- [ ] Given revoked ticket, when page loaded, then shows revoked status.

## Out of scope
- Authenticated ticket download (T-022).

## Technical notes
Public route, no auth guard. Rate limit to prevent enumeration.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
