---
id: T-045
title: Ticket Delivery module — SMS provider interface, outbox, worker
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
New backend module ticket-delivery per apps2.md section 7.1. Generic SMS channel interface, provider-agnostic. Outbox table (DeliveryJob) with event_uuid, payload, status, attempts. Worker polls and sends. Webhook endpoint for provider callbacks (delivery receipts). Idempotent processing.

## User story
As the system, I want to send ticket SMS automatically after exit so the customer receives their receipt.

## Acceptance criteria
- [ ] Given exit confirmed, when ticket generated, then SMS delivery job created in same transaction.
- [ ] Given provider accepts, when webhook receives ACCEPTED, then status updated.
- [ ] Given provider delivers, when webhook receives DELIVERED, then status updated.
- [ ] Given provider error, when retry, then exponential backoff, max 3 attempts.
- [ ] Given duplicate webhook, when processed, then idempotent (no double status change).

## Out of scope
- Specific provider integration (configurable later).
- WhatsApp automation (explicitly excluded).

## Technical notes
NestJS module: TicketDeliveryModule. Channels: SmsChannelInterface. Outbox pattern ensures reliability.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
