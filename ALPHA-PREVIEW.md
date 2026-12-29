# Project 0 → 100 — Alpha preview

Life changes. So should your goals.

This is a mobile-first Alpha release. With owner approval, Netlify publishes only the alpha directory. Original legacy files remain in Git history but are not included in this release. Old entry URLs redirect to the Alpha app. Browser-local old keys are untouched.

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
7. Continue toward authenticated production data storage; this Alpha release is owner-approved and local-first.

The preview deliberately does not seed any personal financial or health data.
Debt/business tools are not yet ported; previous device-local records remain untouched. The Alpha settings page offers local backup and legacy archival if data is detected on the original origin.
