---
id: T-034
title: Client sync engine (queue drain, retry, conflict UI, status badges)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Service worker / background sync: on online, drain queue in dependency order (entry before exit before payment). Exponential backoff retry. On CONFLICT: mark local record, show resolution UI (supervisor). Status badges on all screens: pending, syncing, synced, conflict, failed.

## User story
As an agent, I want my offline work to sync automatically when I'm back online.

## Acceptance criteria
- [ ] Given 3 pending ops, when online, then sent in order, all marked SYNCED.
- [ ] Given conflict on entry, when sync, then local record marked CONFLICT, supervisor notified.
- [ ] Given failed op after 3 retries, when max reached, then FAILED, manual retry button.

## Out of scope
- Server-side conflict resolution (T-035).

## Technical notes
Register sync event in service worker. Navigator.onLine + custom heartbeat to detect real backend reachability.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
