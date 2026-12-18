---
id: T-030
title: Parking settings (name, address, phone, logo, timezone, currency) admin CRUD
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
Single-parking config entity. Admin UI: form with logo upload (local storage or base64 for MVP), fields per spec 14.1. Used in tickets and SMS.

## User story
As an admin, I want to configure parking identity so tickets and messages are branded.

## Acceptance criteria
- [ ] Given fresh install, when admin opens settings, then defaults shown.
- [ ] Given logo uploaded, when ticket generated, then logo appears on PDF.
- [ ] Given phone/address changed, when SMS sent, then new info used.

## Out of scope
- Multi-parking.

## Technical notes
Singleton table or key-value. Cache in memory.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
