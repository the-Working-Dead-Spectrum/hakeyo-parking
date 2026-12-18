---
id: T-038
title: Service Worker cache strategies (static cache-first, API network-first with offline fallback)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
Workbox: precacheManifest for static assets. Runtime caching: API routes network-first with 5s timeout, fallback to IndexedDB for GET /parked, /history, /dashboard. POST requests queued offline only. Cache expiration: static 30d, API 5min.

## User story
As an agent, I want the app to load and show cached data even without internet.

## Acceptance criteria
- [ ] Given offline, when opening app, then shell loads, cached parked list shown.
- [ ] Given offline, when POST entry, then queued, optimistic UI update.
- [ ] Given online after offline, when refresh, then fresh data fetched.

## Out of scope
- Background sync (T-034).

## Technical notes
workbox.strategies.NetworkFirst, StaleWhileRevalidate. Skip waiting on update.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
