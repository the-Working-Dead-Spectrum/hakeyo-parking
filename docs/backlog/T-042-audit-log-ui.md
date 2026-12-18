---
id: T-042
title: Audit log UI (admin/supervisor: table, filters, detail drawer)
status: todo
owner: fullstack-devops
author_of_code:
priority: P1
size: S
---

## Context
Admin menu → Journal d'activité. Table: date, user, action, entity, details (old/new JSON diff). Filters sidebar. Detail drawer shows full payload. Mobile: cards with expand.

## User story
As a supervisor, I want to browse the audit trail to investigate discrepancies.

## Acceptance criteria
- [ ] Given filter by user, when applied, then only their actions shown.
- [ ] Given row click, when drawer opens, then old/new values formatted.
- [ ] Given agent role, when accessing, then only own actions (or 403).

## Out of scope
- Real-time audit stream.

## Technical notes
Reuses audit API. JSON diff highlight (green/red).

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
