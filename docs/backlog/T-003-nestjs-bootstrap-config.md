---
id: T-003
title: NestJS bootstrap, config and global error handling
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: S
---

## Context
Bootstrap NestJS app: env config (validated), global exception filter, validation pipe, Swagger, CORS, logging. Health check endpoint.

## User story
As a developer, I want a solid backend foundation so that feature modules plug in cleanly.

## Acceptance criteria
- [ ] Given the app starts, when /health is called, then 200 OK.
- [ ] Given invalid env, when booting, then fails fast with clear error.
- [ ] Given Swagger, when /api/docs is opened, then endpoints listed.

## Out of scope
- Feature modules.

## Technical notes
@nestjs/config with Joi. Helmet. Rate limiting basic.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
