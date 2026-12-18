---
id: T-032
title: IndexedDB offline store (Dexie schema: sessions, payments, tickets, sync queue)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Dexie.js schema mirroring backend entities needed offline: ParkingSession (entry), Payment, Ticket, SyncOperation. Each local record has uuid, device_id, user_id, status (LOCAL_PENDING, SYNCING, SYNCED, CONFLICT, FAILED), attempt_count, local_created_at.

## User story
As an agent offline, I want my entries/exits/payments saved locally so nothing is lost.

## Acceptance criteria
- [ ] Given offline entry, when submitted, then stored in IndexedDB with LOCAL_PENDING.
- [ ] Given offline exit+payment, when submitted, then linked to entry via session uuid.
- [ ] Given app reload offline, when opened, then local data visible.

## Out of scope
- Sync logic (T-034+).

## Technical notes
Dexie versioned schema. UUID v4 for local IDs. Compound indexes for queries.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
