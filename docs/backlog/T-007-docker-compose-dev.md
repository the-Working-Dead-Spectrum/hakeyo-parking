---
id: T-007
title: Docker Compose for local development
status: todo
owner: fullstack-devops
author_of_code:
priority: P1
size: S
---

## Context
docker-compose.yml with PostgreSQL (and optional pgadmin) for local dev. Env-based config.

## User story
As a developer, I want one command to start dependencies locally.

## Acceptance criteria
- [ ] Given docker compose up, when run, then PostgreSQL is reachable on configured port.
- [ ] Given .env, when used, then connection string matches.

## Out of scope
- Production images.

## Technical notes
Postgres 16. Volume for data. Healthcheck.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
