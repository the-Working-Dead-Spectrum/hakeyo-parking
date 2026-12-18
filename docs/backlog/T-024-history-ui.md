---
id: T-024
title: History UI (desktop table, mobile cards, filters sidebar, export buttons)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Mobile: collapsible filter drawer, cards with key info, tap → detail. Desktop: sidebar filters, full table with all columns, sticky header. Export Excel/PDF buttons. Detail sheet links to ticket verification.

## User story
As a supervisor, I want to search and export history on any device.

## Acceptance criteria
- [ ] Given mobile, when opening history, then filters in drawer, cards scrollable.
- [ ] Given desktop, when opening history, then table with sort/filter/pagination.
- [ ] Given export click, when Excel, then file downloads with visible data.
- [ ] Given detail tap, when opened, then session + payment + ticket info shown.

## Out of scope
- Advanced analytics.

## Technical notes
Reuses history API. TanStack Query or Pinia for state.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
