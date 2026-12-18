---
id: T-026
title: Reports UI (dashboard cards, period picker, agent breakdown, export)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Supervisor/admin screen: period selector (today, yesterday, week, month, custom), KPI cards (revenue, transactions, avg, by method), agent table, export Excel/PDF. Mobile: stacked cards, horizontal scroll for agent table.

## User story
As a supervisor, I want a clear financial dashboard to verify daily takings.

## Acceptance criteria
- [ ] Given period change, when applied, then all cards update.
- [ ] Given agent table, when sorted, then reorders.
- [ ] Given export, when PDF, then formatted report with period and generation date.

## Out of scope
- Real-time push (reports are on-demand).

## Technical notes
Reuses reports API. Chart.js optional for trends (deferred).

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
