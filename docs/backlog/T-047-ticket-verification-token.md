---
id: T-047
title: Secure ticket verification token & public page (apps2.md 3.2)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
Each ticket gets unguessable verification_token (nanoid 24+ chars). Public GET /verify/:token shows ticket number, plate, amount, date, status. No personal data. Token revocable. Configurable TTL. Rate limited.

## User story
As a vehicle owner, I want to verify my ticket via the SMS link without logging in.

## Acceptance criteria
- [ ] Given valid token, when GET /verify/:token, then public ticket info displayed.
- [ ] Given invalid/expired token, when GET, then 404 with generic message.
- [ ] Given revoked ticket, when GET, then shows "Ticket annulé".
- [ ] Given enumeration attempt, when rate limited, then 429.

## Out of scope
- Authenticated ticket download (handled in T-022).

## Technical notes
Token stored on Ticket. Index on verification_token. Public route no auth guard.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
