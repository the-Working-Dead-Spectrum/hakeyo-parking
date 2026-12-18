---
id: T-006
title: CI pipeline (lint, typecheck, tests)
status: todo
owner: fullstack-devops
author_of_code:
priority: P1
size: S
---

## Context
GitHub Actions workflow: install, lint, typecheck, unit tests for frontend and backend. No deploy (local only).

## User story
As a team, I want automated quality checks on PRs.

## Acceptance criteria
- [ ] Given a PR, when opened, then CI runs lint/typecheck/tests.
- [ ] Given a failing test, when CI runs, then build fails.

## Out of scope
- Deployment.

## Technical notes
Prepare artifacts only; never execute deploy.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
