---
id: T-013
title: Parked vehicles list API (active sessions with duration, estimated amount, sync status)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
GET /api/parked — paginated list of active sessions. Compute duration (server now - entry_at), billable_periods = MAX(1, CEIL(duration_sec/86400)), estimated_amount = periods * tariff_amount. Include vehicle details, entry agent, sync_status.

## User story
As an agent, I want to see all vehicles currently parked with live duration and estimated cost.

## Acceptance criteria
- [ ] Given active sessions, when GET, then each has duration_seconds, billable_periods, estimated_amount.
- [ ] Given filter ?type=SUV, when GET, then filtered.
- [ ] Given sort ?sort=entry_at:asc, when GET, then ordered.

## Out of scope
- Realtime push (T-046).

## Technical notes
Tariff snapshot from session (not current tariff). Duration computed in DB or service.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
