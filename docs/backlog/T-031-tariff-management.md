---
id: T-031
title: Tariff management (amount, period duration, effective date, history) admin CRUD
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
Tariff entity: amount (XOF), duration_hours (default 24), effective_at, is_active, created_by. Admin UI: list with history, add new future tariff. Entry snapshot uses active tariff at entry_at.

## User story
As an admin, I want to schedule tariff changes so they apply automatically on the effective date.

## Acceptance criteria
- [ ] Given new tariff effective tomorrow, when entry today, then old tariff used.
- [ ] Given new tariff effective today, when entry now, then new tariff used.
- [ ] Given tariff history, when viewed, then all past tariffs listed with dates.

## Out of scope
- Multiple tariff grids (vehicle type based).

## Technical notes
Unique constraint on effective_at (one tariff per date). Query: latest tariff where effective_at <= entry_at.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
