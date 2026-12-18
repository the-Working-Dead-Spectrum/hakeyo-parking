---
id: T-027
title: Operational dashboard API (live counts: present, entries today, exits today, revenue today, long-stay >24h, pending sync)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
GET /api/dashboard — returns counters for real-time dashboard. Computed from active sessions + today's confirmed payments + pending sync queue.

## User story
As an agent, I want a live overview of the parking situation at a glance.

## Acceptance criteria
- [ ] Given 5 active sessions, when GET, then vehicles_present=5.
- [ ] Given 10 entries today, when GET, then entries_today=10.
- [ ] Given 3 long-stay (>24h), when GET, then long_stay_count=3.
- [ ] Given 2 pending sync ops, when GET, then pending_sync=2.

## Out of scope
- WebSocket push (T-046).

## Technical notes
Simple counts, cached briefly (5s) to reduce DB load.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
