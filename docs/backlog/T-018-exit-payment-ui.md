---
id: T-018
title: Exit & payment UI (mobile stepper: search → summary → payment → confirm → ticket)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Mobile stepper: 1) Recherche (plate/ref), 2) Récapitulatif (readonly, amount prominent), 3) Paiement (select: Espèces, Orange Money, Wave, MTN Money, Moov Money), Espèces: amount received → change, Mobile Money: operator + ref optional, 4) Confirmation (explicit button), 5) Ticket view with actions.

## User story
As an agent at the exit, I want a guided flow so I collect payment and issue the ticket without mistakes.

## Acceptance criteria
- [ ] Given session, when entering payment, then amount_due shown, cannot be edited.
- [ ] Given Espèces, when amount_received < amount_due, then validation blocked.
- [ ] Given Mobile Money, when operator selected, then ref field shown.
- [ ] Given confirm, when offline, then queued with payment LOCAL_PENDING.
- [ ] Given double submit, when rapid taps, then only one transaction created.

## Out of scope
- PDF generation (T-022).
- SMS delivery (T-035+).

## Technical notes
Optimistic UI with sync status. Idempotency key per payment attempt.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
