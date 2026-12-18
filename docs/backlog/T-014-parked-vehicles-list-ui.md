---
id: T-014
title: Parked vehicles list UI (mobile cards, desktop table, search, filters, realtime)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Mobile: cards with plate, type/model, entry time, live duration, estimated amount, sync badge, tap → detail. Desktop: table with all columns. Search by plate or reference. Filters: type, sort by entry/duration. Socket.IO updates duration and list without full reload.

## User story
As an agent, I want a live view of parked vehicles so I can spot long-stayers and prepare exits.

## Acceptance criteria
- [ ] Given mobile, when viewing Présents, then cards render, no horizontal scroll.
- [ ] Given search input, when typing plate, then filtered instantly.
- [ ] Given another device adds entry, when list open, then new card appears within 2s.
- [ ] Given offline indicator, when sync pending, then badge shown on affected rows.

## Out of scope
- Detail sheet (T-015).

## Technical notes
Duration timer client-side (setInterval) synced to server time offset. Reconnect with fallback polling.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
