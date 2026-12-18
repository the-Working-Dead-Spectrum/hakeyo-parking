---
id: T-029
title: User preferences (home screen, display, notifications) API + UI
status: todo
owner: fullstack-devops
author_of_code:
priority: P1
size: S
---

## Context
UserPreference entity: home_screen (dashboard|entry|parked|exit), theme, density, notifications. API: GET/PUT /api/me/preferences. UI: settings screen accessible from menu.

## User story
As an agent, I want the app to open on my work station screen (entry/exit/supervision).

## Acceptance criteria
- [ ] Given preference set to "entry", when login, then redirected to Entrée.
- [ ] Given preference changed, when saved, then applied on next navigation.
- [ ] Given device A and B, when different prefs, then each respects its own.

## Out of scope
- Push notifications.

## Technical notes
Stored per user (not per device) but could extend to device-specific.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
