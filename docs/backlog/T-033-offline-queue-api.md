---
id: T-033
title: Offline queue API (POST /api/sync/batch — idempotent receive, conflict detection)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Endpoint receives batch of operations (entries, exits, payments) with client UUIDs. For each: validate permissions, check conflicts (duplicate plate active), apply if valid, return results with server IDs and statuses. Idempotent: same client UUID returns same result.

## User story
As the backend, I want to accept offline batches safely so agents can sync reliably.

## Acceptance criteria
- [ ] Given batch with new entry, when valid, then session created, server ID returned.
- [ ] Given batch with entry for plate already active server-side, when processed, then CONFLICT returned.
- [ ] Given same batch resent, when processed, then same server IDs returned (idempotent).

## Out of scope
- Client-side queue management.

## Technical notes
Transaction per operation or batch. Operation type enum. SyncOperation table records each.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
