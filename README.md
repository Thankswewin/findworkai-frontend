# FindWorkAI

A workspace for researching business opportunities, building a shortlist, and preparing thoughtful introductions.

The public experience runs without external accounts or AI credentials. Visitors can explore a clearly fictional sample collection or add prospects from their own research. Notes, saved businesses, and edited drafts persist in the current browser. CSV exports identify sample entries and protect spreadsheet cells from formula interpretation. No outreach is sent by this workflow.

## Run locally

Use a supported Node.js installation and npm.

```sh
npm ci
npm run build
npm run start -- --hostname 0.0.0.0 --port 3000
```

Open `http://localhost:3000`. For development, use `npm run dev`. Run development and production builds separately because they share `.next` artifacts.

If Chromium is already installed, `PUPPETEER_SKIP_DOWNLOAD=true npm ci` skips the optional Puppeteer browser download. The workspace browser tests use `PLAYWRIGHT_CHROMIUM_PATH`, an installed `/usr/bin/chromium`, or Playwright's managed Chromium in that order.

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Product introduction and entry into the workspace |
| `/search` | Sample collection, manually entered prospects, notes, shortlist, templates and CSV export |
| `/pricing` | Current availability and connected-service limitations |
| `/contact` | Existing project feedback channels |
| `/login`, `/register` | Existing account workflows when configured |
| `/dashboard` | Existing connected workspace when configured |

Accounts require Supabase configuration. Without it, account and dashboard routes show an availability screen. Existing connected search and account integrations remain in the repository. They need separate verification against an authorized deployment before production use. A failed connected search never becomes a fictional success.

AI generation requires server-only configuration and an authenticated account. See [generation security](docs/GENERATION_SECURITY.md). Do not place provider credentials in `NEXT_PUBLIC_` variables, committed environment files, or deployment configuration. Previously published credentials must be treated as exposed. Their revocation is a separate provider operation.

## Verify changes

With the production server running and no connected-service configuration, run the focused desktop/mobile workflow suite.

```sh
npm run test:workspace
npm run test:ci -- --runInBand src/lib/__tests__/generation-security.test.ts src/app/auth/callback/__tests__/route.test.ts
```

The browser suite covers the homepage entry, sample review, persistence, export, manual research, empty states, storage failure, account availability, mobile navigation, and responsive layouts. It blocks external browser requests. API and account tests use mocks.

Repository-wide checks are also available.

```sh
npm run lint
npm run type-check
npm run test:ci -- --runInBand
```

These broader checks currently contain legacy failures. The existing Next.js build skips lint/type validation, so a successful build alone does not certify them. See the [review and verification report](docs/WEBSITE_REVIEW.md) for the current scope and limitations.

## Project context

The application uses Next.js 14, React, TypeScript, Tailwind CSS, Supabase, and existing backend integrations. The companion [backend repository](https://github.com/Thankswewin/findworkai-backend) documents connected business discovery and outreach services.

FindWorkAI was created by [Pheelymon](https://github.com/Thankswewin). Production deployment is separate from this review branch.
