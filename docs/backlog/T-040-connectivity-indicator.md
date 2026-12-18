---
id: T-040
title: Connectivity indicator (online, offline, syncing, error) in top bar
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
Global status component: green dot (online), gray (offline), spinning (syncing), red (sync error with count). Tap → sync details panel (pending ops, conflicts, last sync time). Distinguish navigator.onLine from actual backend reachability.

## User story
As an agent, I want to know if my data is synced or stuck.

## Acceptance criteria
- [ ] Given backend reachable, when online, then green.
- [ ] Given backend unreachable, when navigator.onLine, then yellow/degraded.
- [ ] Given 3 pending ops, when syncing, then spinner + count.
- [ ] Given conflict, when sync error, then red + tap shows details.

## Out of scope
- Detailed sync log (admin only).

## Technical notes
Heartbeat endpoint /api/health every 30s. Pinia store for global sync state.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
