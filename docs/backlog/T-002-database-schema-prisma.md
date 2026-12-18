---
id: T-002
title: Prisma schema and initial migration
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Define the data model from spec section 24 plus ticket delivery fields (apps2.md section 6). Entities: User, Role, Vehicle, ParkingSession, Payment, Ticket, Tariff, AuditLog, Device, SyncOperation, UserPreference, TicketDelivery, OutboxJob.

## User story
As a developer, I want the database schema and migrations so that backend modules can persist data consistently.

## Acceptance criteria
- [ ] Given the Prisma schema, when migration runs, then all tables are created with FKs and unique constraints.
- [ ] Given seed data, when seeded, then roles (admin, supervisor, agent) and default tariff exist.
- [ ] Given a vehicle with two active sessions attempt, then DB constraint prevents it.

## Out of scope
- Business logic (handled by services).

## Technical notes
UUIDs for sync entities. Amounts as integers (XOF). Timestamps UTC. recipient_phone on ParkingSession.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
