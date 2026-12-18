---
id: T-001
title: Project scaffold and monorepo setup
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Initialize the parking management PWA project structure. Stack: Nuxt 4 (Vue 3, TypeScript, Tailwind, shadcn-vue) frontend, NestJS (TypeScript) backend, PostgreSQL + Prisma. Separate frontend/ and backend/ directories. Define environment configuration and README.

## User story
As a developer, I want a reproducible project scaffold so that the team can start implementing features consistently.

## Acceptance criteria
- [ ] Given a fresh clone, when I run install and dev commands, then both frontend and backend start without errors.
- [ ] Given the scaffold, when I inspect the tree, then frontend/ and backend/ are separated with clear module boundaries.
- [ ] Given env files, when I copy .env.example, then the app runs with dummy values.

## Out of scope
- CI/CD pipeline (T-006).
- Docker production images (T-007).

## Technical notes
ADR-0001. Monorepo with pnpm workspaces optional. TS strict mode. ESLint + Prettier.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
