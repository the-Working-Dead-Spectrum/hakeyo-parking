---
id: T-012
title: Vehicle types reference data (admin CRUD, default seed)
status: todo
owner: fullstack-devops
author_of_code:
priority: P1
size: S
---

## Context
Seed: Berline, SUV/4x4, Pick-up, Camionnette, Camion, Autre. Admin can add/edit/reorder/disable. Used in entry form select.

## User story
As an admin, I want to manage vehicle types so the list matches local usage.

## Acceptance criteria
- [ ] Given fresh DB, when seeded, then 6 types exist.
- [ ] Given admin, when adding type, then appears in entry form.
- [ ] Given disabled type, when entry form loads, then not shown.

## Out of scope
- Complex categorization.

## Technical notes
Simple table: id, name, is_active, sort_order.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
