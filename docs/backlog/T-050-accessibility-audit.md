---
id: T-050
title: Accessibility audit (WCAG 2.1 AA, contrast, keyboard, screen reader)
status: todo
owner: fullstack-qa
author_of_code:
priority: P1
size: M
---

## Context
Audit all screens for: color contrast ≥4.5:1, focus visible, keyboard navigation, ARIA labels, screen reader announcements (live regions for duration updates), form error association, language attributes. Spec section 20 requirements.

## User story
As an agent with accessibility needs, I want the app usable with assistive technology.

## Acceptance criteria
- [ ] Given axe-core scan, when run on all routes, then zero critical/serious violations.
- [ ] Given keyboard-only, when tabbing through entry form, then logical order, all controls reachable.
- [ ] Given screen reader, when duration updates, then announced politely.
- [ ] Given high contrast mode, when enabled, then UI remains readable.

## Out of scope
- Full AAA compliance.

## Technical notes
eslint-plugin-jsx-a11y. axe-playwright in CI. Test with NVDA/VoiceOver.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
