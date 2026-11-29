# HVD Sugar — hvdsugar.com

Landing page for **HVD Sugar**, a sugaring hair-removal studio opening in Jacksonville, FL. Part of HVD (Hustle Vibe and Drip).

## What's here

- `index.html` — premium landing page: hero, service menu with prices, "Why sugaring", The Sugar Shelf (retail, coming soon), and a booking-interest form.
- `styles.css` — HVD design system (Anton / Manrope / JetBrains Mono, cream / ink / coral), mobile-first.
- `script.js` — scroll-reveal animations + form handling (POSTs to `/api/submit`, shows a success state).
- `api/submit.js` — Vercel serverless function. Validates the submission and stores it as JSON in Vercel Blob under `submissions/`. If Blob isn't configured it still returns `200 { ok: true, stored: false }` so the form never breaks.
- `vercel.json` — clean URLs.
- `package.json` — declares the `@vercel/blob` dependency.

## Deploy on Vercel

1. Import this repo in Vercel (Add New → Project → Import Git Repository).
2. Framework preset: **Other** (static site + serverless function in `/api`). No build command needed.
3. Add the domain `hvdsugar.com` in Project → Settings → Domains.
4. Create a Blob store (Storage → Create → Blob) and connect it to the project. Vercel injects `BLOB_READ_WRITE_TOKEN` automatically. Without it, the form still works but submissions aren't stored.
5. Deploy.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Optional (auto-set when a Blob store is connected) | Lets `/api/submit` persist booking-interest submissions to Vercel Blob. |

## Submissions

Each booking-interest signup is stored as a JSON blob at `submissions/<timestamp>-<random>.json` with fields: `name`, `contact`, `service`, `timing`, `note`, `source`, `submittedAt`.

Contact: hello@hvdsugar.com
