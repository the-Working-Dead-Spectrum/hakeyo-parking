---
id: T-039
title: PWA update flow (detect, notify, preserve local data, reload)
status: todo
owner: fullstack-devops
author_of_code:
priority: P1
size: S
---

## Context
Service worker detects new version. Show non-blocking toast: "New version available, tap to refresh". On click: skipWaiting, clients.claim, reload. Before reload: flush pending IndexedDB writes to ensure no data loss.

## User story
As an agent, I want updates applied safely without losing my offline work.

## Acceptance criteria
- [ ] Given new SW, when detected, then toast shown.
- [ ] Given toast click, when reload, then new version active, local queue intact.
- [ ] Given pending sync ops, when update applied, then ops still in queue.

## Out of scope
- Forced update.

## Technical notes
workbox-window or custom registration. beforeinstallprompt for install UX.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
