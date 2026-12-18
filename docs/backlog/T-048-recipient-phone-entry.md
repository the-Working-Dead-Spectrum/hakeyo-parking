---
id: T-048
title: Recipient phone at entry (form field, E.164 normalization, consent, optional flow)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
Extend entry API (T-010) and UI (T-011): recipient_phone (E.164, default +225), recipient_consent (boolean), recipient_consent_at. Required in standard flow; optional with recorded reason if omitted. Stored on ParkingSession.

## User story
As an agent at entry, I want to capture the ticket recipient's phone so SMS is sent automatically at exit.

## Acceptance criteria
- [ ] Given entry form, when phone entered, then normalized to E.164 (+225XXXXXXXXX).
- [ ] Given invalid format, when submit, then validation error shown.
- [ ] Given consent unchecked, when submit, then validation error.
- [ ] Given "client refuses" reason selected, when submit, then phone optional, reason stored.

## Out of scope
- Phone validation via SMS OTP.

## Technical notes
libphonenumber-js for parsing/formatting. Phone stored per session (not on Vehicle).

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
