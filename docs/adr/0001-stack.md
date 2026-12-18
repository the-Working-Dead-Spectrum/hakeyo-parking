# ADR 0001 — Technology stack

## Status
Accepted

## Context
PWA for parking management, multi-user, offline-first, Mobile First.

## Decision
- Frontend: Nuxt 4 / Vue 3 / TypeScript / Tailwind CSS / shadcn-vue, Vite PWA (Workbox), Dexie.js (IndexedDB).
- Backend: NestJS / TypeScript, REST + Socket.IO.
- Database: PostgreSQL + Prisma.
- PDF: PDFKit. QR: qrcode.
- SMS: provider via generic interface (outbox + worker).
- Tests: Vitest + Playwright.

## Consequences
- Single codebase language (TS) reduces context switching.
- Prisma migrations manage schema.
- Offline sync relies on UUIDs + outbox for idempotency.
