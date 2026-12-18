# Conventions

## Code
- TypeScript strict mode everywhere.
- Frontend: Nuxt 4, Vue 3 Composition API, Pinia, Tailwind, shadcn-vue.
- Backend: NestJS modules per domain, Prisma ORM, class-validator DTOs.
- English for code, comments, commits, branches, ADRs, technical docs.

## Naming
- Branches: feat/T-XXX-short-title, fix/T-XXX-short-title.
- Commits: Conventional Commits (feat, fix, refactor, test, docs, chore).
- Files: kebab-case. Components PascalCase. DB tables snake_case plural.

## Architecture
- Backend is source of truth for tariffs, payments, statuses.
- Frontend never authoritative for money.
- REST API + Socket.IO for realtime.
- Offline: IndexedDB (Dexie), UUIDs, outbox pattern, idempotent sync.

## Testing
- Vitest (unit/integration), Playwright (e2e). Rules engine has automated tests.
