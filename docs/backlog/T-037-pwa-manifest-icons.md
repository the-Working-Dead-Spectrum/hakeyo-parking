---
id: T-037
title: PWA manifest, icons, splash screens, theme color, install prompt handling
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
Complete manifest.json: name, short_name, icons (72, 96, 128, 144, 152, 192, 384, 512), theme_color, background_color, display: standalone, start_url, orientation: portrait-primary. Vite PWA plugin generates. Custom install prompt UI.

## User story
As an agent, I want to install the app from the browser so it works like a native app.

## Acceptance criteria
- [ ] Given Chrome Android, when visiting, then install prompt appears after engagement.
- [ ] Given installed, when launched, then no browser UI, standalone.
- [ ] Given icons, when inspected, then all sizes present and maskable.

## Out of scope
- App store distribution.

## Technical notes
Workbox generateSW. Cache strategies: static resources cache-first, API network-first.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
