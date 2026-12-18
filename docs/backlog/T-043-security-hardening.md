---
id: T-043
title: Security hardening (helmet, rate limit, CORS, input validation, secret management)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Helmet headers. Rate limit: 100 req/min per IP, stricter on auth (5/min). CORS: allow frontend origin only. Validation: class-validator on all DTOs, strip unknown. Secrets: .env never committed, .env.example with dummy values. bcrypt cost 12. JWT short expiry (15min access, 7d refresh).

## User story
As the system, I want baseline security so common attacks are mitigated.

## Acceptance criteria
- [ ] Given brute force login, when 5 failures, then 429 for 15min.
- [ ] Given XSS attempt in plate, when submitted, then sanitized/validated.
- [ ] Given .env committed, when pre-commit, then blocked by git-secrets.

## Out of scope
- Penetration testing.

## Technical notes
@nestjs/throttler. helmet(). contentSecurityPolicy for PWA. Prisma $extends for soft delete on financial tables.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
