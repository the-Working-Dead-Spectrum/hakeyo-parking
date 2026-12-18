---
id: T-020
title: Ticket PDF generation (server-side PDFKit, template with all spec fields)
status: todo
owner: fullstack-devops
author_of_code:
priority: P0
size: M
---

## Context
Async job triggered after exit confirmation. Generate PDF with: parking info, ticket number, session reference, vehicle details, entry/exit times, duration, periods, tariff, total amount, payment method/amount/status, entry/exit agents, QR code (verification URL). Store PDF (filesystem or object storage), update Ticket.pdf_path.

## User story
As the system, I want a professional PDF ticket generated for every completed session.

## Acceptance criteria
- [ ] Given completed session, when job runs, then PDF created with all required fields (spec 11.2).
- [ ] Given PDF, when opened, then readable on mobile, downloadable, printable.
- [ ] Given QR code, when scanned, then opens verification page.

## Out of scope
- Client-side PDF generation.

## Technical notes
PDFKit. QR code with qrcode library pointing to /verify/:token. Background worker (BullMQ or simple interval).

## Implementation log
(filled by implementer)

## Review
(filled by tech-lead-po)

## QA report
(filled by fullstack-qa)
