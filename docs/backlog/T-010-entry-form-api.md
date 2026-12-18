---
id: T-010
title: Vehicle entry API (create session, plate normalization, duplicate check)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
POST /api/entries — create parking session. Normalize plate (uppercase, trim spaces, keep significant chars). Reject if active session exists for plate. Store tariff snapshot at entry. Return session with reference (PARK-YYYYMMDD-NNNN).

## User story
As an agent, I want to record a vehicle entry quickly so the timer starts.

## Acceptance criteria
- [ ] Given valid plate + type, when POST, then session created with entry_at = server time.
- [ ] Given plate with active session, when POST, then 409 with existing reference.
- [ ] Given entry, when queried, then tariff_amount and tariff_duration_hours snapshot stored.

## Out of scope
- Offline queue (T-040+).
- Frontend form.

## Technical notes
Plate normalization: uppercase, collapse multiple spaces, preserve hyphens. Unique index on active session per plate.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
