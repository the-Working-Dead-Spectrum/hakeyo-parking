---
id: T-005
title: RBAC and permission guards
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Three roles: admin, supervisor, agent. Permission matrix from spec 4.4. Backend guards enforce; frontend only hides.

## User story
As an admin, I want role-based access so that agents cannot perform privileged actions.

## Acceptance criteria
- [ ] Given an agent token, when calling admin-only endpoint, then 403.
- [ ] Given permission decorator, when applied to route, then guard checks role/permission.
- [ ] Given a disabled account, when login attempted, then denied.

## Out of scope
- User management UI.

## Technical notes
@Roles() decorator + RolesGuard. Permissions stored on Role.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
