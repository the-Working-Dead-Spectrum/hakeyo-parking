---
id: T-011
title: Vehicle entry UI (mobile-first form with plate, type, optional details, recipient phone)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Mobile-first entry screen: plate (required, uppercase), vehicle type (required select), brand/model/color (optional), recipient phone (required in standard flow, E.164 with +225 default), consent checkbox. Bottom nav: Accueil, Entrée, Présents, Sortie, Menu.

## User story
As an agent at the entry post, I want a fast form so I can log vehicles in seconds.

## Acceptance criteria
- [ ] Given mobile 320px, when opening Entrée, then form fits without horizontal scroll.
- [ ] Given plate input, when typing, then auto-uppercase.
- [ ] Given phone input, when typing, then +225 prefixed, E.164 validated.
- [ ] Given submit, when offline, then queued locally with LOCAL_PENDING.

## Out of scope
- Desktop sidebar integration (T-028).

## Technical notes
shadcn-vue form components. Dexie for offline queue. Socket.IO listener for realtime updates.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
