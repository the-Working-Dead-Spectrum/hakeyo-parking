---
id: T-041
title: Audit log API (immutable append-only, filters, pagination, admin only)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
GET /api/audit — filters: user, action, entity_type, entity_id, date_from, date_to. Paginated. Actions per spec 15.2. Supervisor sees all; agent sees own. Immutable: no UPDATE/DELETE on audit_log table.

## User story
As an admin, I want a tamper-proof log of all important actions.

## Acceptance criteria
- [ ] Given entry created, when audit queried, then log shows user, action, entity, timestamp.
- [ ] Given tariff changed, when audit queried, then old/new values shown.
- [ ] Given agent attempts DELETE on audit, then 403.

## Out of scope
- Export (deferred).

## Technical notes
DB trigger or application-level interceptor. Index on (user_id, created_at), (entity_type, entity_id).

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
