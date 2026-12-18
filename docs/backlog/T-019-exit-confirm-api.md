---
id: T-019
title: Exit confirmation API (atomic: payment + close session + ticket number)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
POST /api/exit/confirm — body: session_id, payment_method, amount_received, change_amount, external_ref, idempotency_key. Atomic transaction: create Payment (status=confirmed), update ParkingSession (exit_at, exit_user_id, status=closed, total_amount), generate ticket_number (TKT-YYYYMMDD-NNNN), create Ticket row (verification_token, pdf_path=null initially). Return ticket_id.

## User story
As the system, I want exit and payment recorded atomically so no half-state exists.

## Acceptance criteria
- [ ] Given valid payment, when confirm, then session closed, payment created, ticket row created.
- [ ] Given duplicate idempotency_key, when retry, then returns existing ticket (no double charge).
- [ ] Given session already closed, when confirm, then 409 with existing ticket reference.

## Out of scope
- PDF generation (async, T-022).
- SMS queue (T-035).

## Technical notes
DB transaction. Unique constraint on session_id for closure. Idempotency key stored on Payment.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
