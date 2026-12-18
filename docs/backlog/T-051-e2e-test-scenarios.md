---
id: T-051
title: End-to-end test scenarios (Playwright: 35 recette cases from spec section 28)
status: todo
owner: fullstack-qa
author_of_code:
priority: P0
size: L
---

## Context
Implement the 35 functional recette scenarios from spec section 28 as Playwright tests. Cover: login, entry, duplicate entry, tariff boundaries (12h, 24h, 24h01, 48h, 49h), all 5 payment methods, exit, double exit, ticket generation, QR verification, reprint, history, reports, multi-device realtime, offline entry/exit, sync resume, conflict detection, disabled user, permission checks, responsive at 320/768/1920, home preference, PWA update.

## User story
As QA, I want automated e2e coverage so regressions are caught before delivery.

## Acceptance criteria
- [ ] Given test suite, when run, then all 35 scenarios pass.
- [ ] Given tariff boundary tests, when run, then amounts match spec table exactly.
- [ ] Given offline tests, when run, then operations queued and synced on reconnect.
- [ ] Given multi-device tests, when run, then realtime updates verified.

## Out of scope
- Performance/load testing.

## Technical notes
Playwright with multiple browser contexts for multi-user. Test data isolation per test.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
