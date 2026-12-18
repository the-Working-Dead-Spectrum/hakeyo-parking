# Project context

## Client
Parking operator in Abidjan, Côte d'Ivoire. Multiple agents (admin, supervisor, agent) working simultaneously from smartphones, tablets and desktops.

## Objective
Deliver a PWA for parking management and billing: vehicle entry/exit tracking, automatic tariff calculation (2000 XOF per 24h started), payments (cash + Mobile Money), digital tickets delivered by SMS, offline-first with deferred sync.

## Stack
Nuxt 4 / Vue 3 (TS) + NestJS (TS) + PostgreSQL + Prisma. See docs/adr/0001-stack.md.

## Constraints
- Local development only; no staging/prod access.
- Mobile First, responsive (320px → 1920px+).
- Offline capable with conflict resolution.
- Currency: XOF integer amounts.
- Timezone: Africa/Abidjan, stored UTC.
- MVP excludes: plate OCR, photos, capacity management, reservations, subscriptions, multi-parking, direct Mobile Money API integration.

## Key references
- docs/apps.md (spec v2.0)
- docs/apps2.md (spec v2.1, ticket delivery)
