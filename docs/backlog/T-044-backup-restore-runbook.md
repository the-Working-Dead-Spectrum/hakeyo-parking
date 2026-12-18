---
id: T-044
title: Backup & restore runbook (pg_dump schedule, restore test procedure)
status: todo
owner: fullstack-devops
author_of_code:
priority: P1
size: S
---

## Context
Documented runbook in docs/runbooks/backup-restore.md: daily pg_dump to local folder, retention 30d. Restore procedure: stop app, drop/recreate DB, pg_restore, verify counts. Test quarterly.

## User story
As ops, I want a tested backup strategy so data loss is recoverable.

## Acceptance criteria
- [ ] Given runbook, when followed, then DB restored to consistent state.
- [ ] Given test restore, when executed, then all tables row counts match.

## Out of scope
- Automated cloud backup (local only).

## Technical notes
pg_dump --format=custom --no-owner --no-privileges.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
