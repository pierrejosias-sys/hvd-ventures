# HVD Dance Studio — hvddancestudio.com

Landing page for **HVD Dance Studio**, Jacksonville edition — part of HVD Studios (Miami · Jax · NY · LA · Chicago · ATL) and HVD (Hustle Vibe and Drip). Lead instructor: Kaitlin.

## What's here

- `index.html` — premium landing page: hero with Jacksonville + Opening soon badges, class styles (Hip Hop, Heels, Contemporary, Dance Fitness), memberships teaser (unlimited + drop-ins), instructor section for Kaitlin, city-editions strip, and a waitlist form.
- `styles.css` — HVD design system (Anton / Manrope / JetBrains Mono, cream / ink / coral), mobile-first.
- `script.js` — scroll-reveal animations + form handling (POSTs to `/api/submit`, shows a success state).
- `api/submit.js` — Vercel serverless function. Validates the submission, stores it as JSON in Vercel Blob under `submissions/`, and sends a Brevo welcome email when configured. If Blob isn't configured it still returns `200 { ok: true, stored: false }` so the form never breaks.
- `og-image.jpg` — 1200×630 social share card (Open Graph / Twitter), referenced by the meta tags in `index.html`.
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
| `BREVO_API_KEY` | Optional | Brevo API key used to send the welcome email after a signup. Without it, no email is sent (form still works). |
| `BREVO_SENDER_EMAIL` | Optional (required for email) | Verified Brevo sender address for the welcome email — use `hello@hvddancestudio.com`. Must be a verified sender/domain in Brevo. |

## Welcome emails

When a signup's contact field is an email address and both `BREVO_API_KEY` and `BREVO_SENDER_EMAIL` are set, `/api/submit` sends a welcome email via the Brevo transactional API (`POST https://api.brevo.com/v3/smtp/email`) from `BREVO_SENDER_EMAIL` (hello@hvddancestudio.com):

- **Subject:** "You're on the list — HVD Dance Studio Jacksonville"
- **Body:** confirms the waitlist spot, echoes the styles and experience level they picked, and notes HVD Dance Studio is opening soon in Jacksonville.

Phone-number signups don't get an email. If Brevo is unconfigured or the send fails, the endpoint logs the error and still returns `200` — the form never breaks.

## Submissions

Each waitlist signup is stored as a JSON blob at `submissions/<timestamp>-<random>.json` with fields: `name`, `contact`, `styles`, `level`, `note`, `source`, `submittedAt`.

Contact: hello@hvddancestudio.com
