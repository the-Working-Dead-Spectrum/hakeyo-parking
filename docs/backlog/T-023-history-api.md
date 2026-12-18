---
id: T-023
title: Parking history API (paginated, search, filters, exports)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
GET /api/history — paginated closed sessions. Filters: date range (entry/exit), plate, reference, ticket number, agent, vehicle type, payment method, amount range, status. Search: plate, reference, ticket number. Sortable columns.

## User story
As a supervisor, I want to browse all past sessions with filters to audit operations.

## Acceptance criteria
- [ ] Given 1000 sessions, when paginated, then 20/page with correct total.
- [ ] Given filter date_from=2026-01-01&date_to=2026-01-31, when GET, then only that month.
- [ ] Given search=ABC-123, when GET, then matching plates/refs.
- [ ] Given export=excel, when GET, then .xlsx downloaded with filters applied.

## Out of scope
- Real-time updates (history is immutable).

## Technical notes
Export uses same query + streaming response. Excel: exceljs. PDF: PDFKit table.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
