---
id: T-017
title: Exit summary & definitive calculation (server-side tariff, periods, amount)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
POST /api/exit/calculate — body: session_id, exit_at (optional, defaults to server now). Returns: entry_at, exit_at, duration_sec, billable_periods, tariff_amount, tariff_duration_hours, total_amount. Calculation: MAX(1, CEIL(duration/86400)) * tariff_amount. Server is authority.

## User story
As an agent, I want the exact bill calculated automatically so there are no errors.

## Acceptance criteria
- [ ] Given 12h duration, when calculated, then 1 period, 2000 XOF.
- [ ] Given 24h exactly, when calculated, then 1 period, 2000 XOF.
- [ ] Given 24h01, when calculated, then 2 periods, 4000 XOF.
- [ ] Given 48h exactly, when calculated, then 2 periods, 4000 XOF.
- [ ] Given 49h, when calculated, then 3 periods, 6000 XOF.
- [ ] Given tariff change after entry, when calculated, then uses entry tariff snapshot.

## Out of scope
- Payment recording.

## Technical notes
Unit tests for all boundary cases (spec section 3.1 examples).

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
