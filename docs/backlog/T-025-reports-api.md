---
id: T-025
title: Financial reports API (daily/weekly/monthly/custom, by payment method, by agent)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
GET /api/reports/financial — query: period (day/week/month/custom), date_from, date_to, group_by (payment_method, agent). Returns: total_revenue, cash_total, mobile_money_breakdown, transaction_count, avg_ticket, by_agent breakdown (entries, exits, revenue, cancellations, corrections). Only confirmed payments included. Pending sync excluded.

## User story
As an admin, I want accurate financial reports to control daily revenue.

## Acceptance criteria
- [ ] Given day period, when called, then revenue matches sum of confirmed payments that day.
- [ ] Given group_by=payment_method, when called, then cash/orange/wave/mtn/moov totals.
- [ ] Given group_by=agent, when called, then per-agent stats.
- [ ] Given pending sync payments, when called, then excluded from totals.

## Out of scope
- Scheduled email reports.

## Technical notes
Aggregation in DB (Prisma $queryRaw or SQL view). Indexes on payment_at, method, status.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
