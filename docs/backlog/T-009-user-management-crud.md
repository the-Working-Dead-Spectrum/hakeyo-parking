---
id: T-009
title: User management CRUD (admin)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Admin endpoints + UI to list, create, update, disable users, assign roles, reset password. Audit log entries.

## User story
As an admin, I want to manage user accounts so that agents can access the app.

## Acceptance criteria
- [ ] Given admin, when creating user, then user can log in.
- [ ] Given disable, when user logs in, then denied.
- [ ] Given role assignment, when changed, then permissions update.

## Out of scope
- Self-registration.

## Technical notes
Password reset generates temporary password. Email optional (username).

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
