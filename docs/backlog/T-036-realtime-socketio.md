---
id: T-036
title: Real-time Socket.IO (entry, exit, payment, session update, conflict resolved events)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Socket.IO server: rooms per parking (single). Events: entry:created, session:updated, exit:confirmed, payment:confirmed, ticket:generated, conflict:resolved, settings:changed. Client: auto-reconnect, fallback polling, join room on auth.

## User story
As an agent, I want all devices to update instantly when any agent acts.

## Acceptance criteria
- [ ] Given device A creates entry, when device B on dashboard, then vehicles_present increments <2s.
- [ ] Given device A confirms exit, when device B on parked list, then vehicle removed <2s.
- [ ] Given network flap, when reconnect, then missed events fetched via REST fallback.

## Out of scope
- Presence indicators.

## Technical notes
Emit after DB commit. Client stores last event timestamp for catch-up.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
