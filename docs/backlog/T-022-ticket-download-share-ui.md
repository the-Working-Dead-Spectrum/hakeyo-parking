---
id: T-022
title: Ticket screen UI (download PDF, share WhatsApp, print, copy link)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Post-exit screen: shows ticket preview (PDF embed or thumbnail), actions: Télécharger, Partager WhatsApp, Imprimer, Copier lien. WhatsApp: Web Share API (file) on mobile; fallback download + open WhatsApp Web on desktop. SMS status badge.

## User story
As an agent, I want to give the ticket to the customer via their preferred channel.

## Acceptance criteria
- [ ] Given mobile with Web Share, when Partager WhatsApp, then native share sheet opens with PDF.
- [ ] Given desktop, when Partager WhatsApp, then PDF downloads and WhatsApp Web opens with prefilled message.
- [ ] Given Copier lien, when clicked, then verification URL copied.
- [ ] Given SMS status, when DELIVERED, then badge shows delivered.

## Out of scope
- SMS sending (T-035+).

## Technical notes
Web Share API Level 2 (files). navigator.share({ files: [...] }). Fallback logic.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
