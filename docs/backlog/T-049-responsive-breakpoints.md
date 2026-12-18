---
id: T-049
title: Responsive breakpoints & layout validation (320, 375, 768, 1024, 1280, 1920)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Systematic responsive implementation per spec sections 16-19. Breakpoints: 320-374 (small phone), 375-767 (phone), 768-1023 (tablet), 1024-1279 (small desktop), 1280-1920+ (large desktop). Components: bottom nav (mobile) ↔ sidebar (desktop), cards (mobile) ↔ tables (desktop), drawer filters (mobile) ↔ sidebar filters (desktop). Touch targets ≥44px.

## User story
As an agent on any device, I want the UI to adapt properly so I can work efficiently.

## Acceptance criteria
- [ ] Given 320px, when viewing any screen, then no horizontal scroll, touch targets ≥44px.
- [ ] Given 768px tablet, when viewing, then 2-3 column stats, compact nav, two-column forms where space allows.
- [ ] Given 1280px desktop, when viewing, then permanent sidebar, full tables, dashboard grid.
- [ ] Given orientation change, when portrait↔landscape, then layout adapts without breakage.

## Out of scope
- Visual design system (colors, typography) — separate design task.

## Technical notes
Tailwind breakpoints: sm:640, md:768, lg:1024, xl:1280, 2xl:1536. Custom 320/375 via CSS. Test matrix in Playwright.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
