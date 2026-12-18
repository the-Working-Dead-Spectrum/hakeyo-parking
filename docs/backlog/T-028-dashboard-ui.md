---
id: T-028
title: Dashboard UI (desktop sidebar layout, mobile bottom nav home, realtime updates)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Desktop: permanent sidebar, top bar, KPI grid, recent entries/exits/transactions tables, quick actions (Nouvelle entrée prominent). Mobile: bottom nav Accueil shows KPIs + quick actions. Socket.IO updates counters without reload. Home preference per user/device (T-029).

## User story
As an agent, I want a home screen that shows the current state and lets me act fast.

## Acceptance criteria
- [ ] Given desktop, when on dashboard, then sidebar + KPIs + recent ops visible.
- [ ] Given mobile, when on Accueil, then bottom nav + KPIs + quick actions.
- [ ] Given another device adds entry, when dashboard open, then vehicles_present increments within 2s.
- [ ] Given home preference set to "Nouvelle entrée", when login, then redirected there.

## Out of scope
- Preference persistence (T-029).

## Technical notes
Socket.IO client with reconnection + polling fallback. Pinia store for dashboard state.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
