# HVD Dance Studio — hvddancestudio.com

Landing page for **HVD Dance Studio**, Jacksonville edition — part of HVD Studios (Miami · Jax · NY · LA · Chicago · ATL) and HVD (Hustle Vibe and Drip). Lead instructor: Kaitlin.

## What's here

- `index.html` — premium landing page: hero with Jacksonville + Opening soon badges, class styles (Hip Hop, Heels, Contemporary, Dance Fitness), memberships teaser (unlimited + drop-ins), instructor section for Kaitlin, city-editions strip, and a waitlist form.
- `styles.css` — HVD design system (Anton / Manrope / JetBrains Mono, cream / ink / coral), mobile-first.
- `script.js` — scroll-reveal animations + form handling (POSTs to `/api/submit`, shows a success state).
- `api/submit.js` — Vercel serverless function. Validates the submission and stores it as JSON in Vercel Blob under `submissions/`. If Blob isn't configured it still returns `200 { ok: true, stored: false }` so the form never breaks.
- `vercel.json` — clean URLs.
- `package.json` — declares the `@vercel/blob` dependency.

## Deploy on Vercel

1. Import this repo in Vercel (Add New → Project → Import Git Repository).
2. Framework preset: **Other** (static site + serverless function in `/api`). No build command needed.
3. Add the domain `hvddancestudio.com` in Project → Settings → Domains.
4. Create a Blob store (Storage → Create → Blob) and connect it to the project. Vercel injects `BLOB_READ_WRITE_TOKEN` automatically. Without it, the form still works but submissions aren't stored.
5. Deploy.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Optional (auto-set when a Blob store is connected) | Lets `/api/submit` persist waitlist submissions to Vercel Blob. |

## Submissions

Each waitlist signup is stored as a JSON blob at `submissions/<timestamp>-<random>.json` with fields: `name`, `contact`, `styles`, `level`, `note`, `source`, `submittedAt`.

Contact: hello@hvddancestudio.com
