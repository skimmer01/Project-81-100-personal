# Project 0 → 100 — Alpha preview

Life changes. So should your goals.

This is a development-only, mobile-first preview. The original production pages
and the main branch have not been changed. Netlify preview contexts publish
only the `alpha/` directory, which contains no legacy seed records.

## Run locally

Serve the alpha directory with a static HTTP server, e.g.
`python3 -m http.server 8000 --directory alpha`.
Run core regression tests: `node --test tests/alpha-model.test.mjs`.

## Included

- Adaptive energy modes and a responsive obsidian/gold shell
- Missions (maximum three on a given day), individual focus timer and Brain Dump
- Goals with changing life priorities and a recalibration history
- Original microlearning, personal link/notes vault, weekly reflection
- Local-only rule-based coach; no cloud inference, financial sync or account integration
- Separate per-record local storage, append-only import and backup export
- Optional legacy archive for data already present on the same browser origin
- Accessible labels, high-contrast and reduced-motion options

## Before a production release

1. Keep and back up existing user-device data; retrieve the actual backup on the
   original origin (the preview cannot access another origin's localStorage).
2. Secure legacy source and deployed assets, including historical copies. Do not
   change repository visibility, history, production or access settings
   without reviewing the consequences and obtaining approval.
3. Implement real authenticated database persistence with per-user authorization,
   data export/delete, backup and non-destructive migration validation.
4. Test iOS Safari/PWA voice permissions, keyboard accessibility, multi-device
   sync and migration on a private staging account.
5. Add authenticated server-side AI coaching only with explicit user consent.
6. Review Deepstash sharing/export compatibility and seek authorization for any
   direct API integration; no scraping or proprietary content import.
7. Obtain approval before promoting an updated entry point to production.

The preview deliberately does not seed any personal financial or health data.
Production debt/business records remain in the legacy app.
