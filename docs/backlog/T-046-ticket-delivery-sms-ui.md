---
id: T-046
title: Ticket delivery UI — SMS status badge, WhatsApp share button, fallback flows
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Post-exit ticket screen (extends T-022): shows recipient phone, SMS status (PENDING/ACCEPTED/DELIVERED/FAILED), "Partager WhatsApp" button, "Télécharger PDF", "Imprimer", "Copier lien". WhatsApp: Web Share API (file) on mobile; desktop: download PDF + open WhatsApp Web with prefilled message. Manual share status tracked (NOT_STARTED, READY, SHARE_OPENED, AGENT_CONFIRMED, NOT_SHARED).

## User story
As an agent, I want to see SMS delivery status and offer WhatsApp as a manual backup.

## Acceptance criteria
- [ ] Given ticket generated, when screen shown, then SMS status badge reflects backend status.
- [ ] Given mobile with Web Share, when Partager WhatsApp, then native share sheet opens with PDF file.
- [ ] Given desktop, when Partager WhatsApp, then PDF downloads and WhatsApp Web opens with prefilled text.
- [ ] Given agent taps AGENT_CONFIRMED, when share sheet closes, then status recorded locally.
- [ ] Given SMS FAILED, when agent taps "Renvoyer", then new delivery job queued.

## Out of scope
- Auto WhatsApp send.

## Technical notes
navigator.share({ files: [pdfBlob] }). WhatsApp Web URL: https://wa.me/<phone>?text=<encoded_message>.

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
