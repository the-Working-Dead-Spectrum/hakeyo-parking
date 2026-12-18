---
id: T-015
title: Session detail sheet (info, actions: exit, edit phone, view history)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
Bottom sheet (mobile) or side panel (desktop) showing: vehicle details, session reference, entry time, live duration/periods/amount, entry agent, sync status, recipient phone (editable before exit), actions: Effectuer sortie, Modifier destinataire, Voir historique véhicule.

## User story
As an agent, I want to inspect a parked vehicle and start its exit from the detail.

## Acceptance criteria
- [ ] Given a session, when tapping card, then sheet opens with correct data.
- [ ] Given recipient phone edit, when saved, then updated on session.
- [ ] Given Effectuer sortie, when tapped, then navigates to exit flow with session preloaded.

## Out of scope
- Exit flow itself (T-016+).

## Technical notes
Reuses session detail API (GET /api/sessions/:id).

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
