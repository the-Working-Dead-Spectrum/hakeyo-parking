---
id: T-004
title: Authentication (login, logout, JWT refresh)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Login with username/email + password. Secure session, refresh token rotation, explicit logout, configurable expiry, session revocation.

## User story
As an agent, I want to log in securely so that I can access the app.

## Acceptance criteria
- [ ] Given valid credentials, when login, then access + refresh tokens returned.
- [ ] Given invalid credentials, when login, then 401 with generic message.
- [ ] Given expired access token, when refresh, then new access token issued.
- [ ] Given logout, when called, then refresh token revoked.

## Out of scope
- User CRUD (T-005).

## Technical notes
bcrypt passwords. JWT with short-lived access. HttpOnly refresh cookie optional.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
