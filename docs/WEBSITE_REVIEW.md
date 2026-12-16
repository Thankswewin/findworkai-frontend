# Website review and revised journey

The public entry now leads to a working opportunity workspace. Visitors can explore clearly fictional examples, or add prospects from their own research. They can filter a collection, review an opportunity, save notes and editable introduction templates, and export a labelled CSV shortlist. Workspace data stays in browser storage and has no account sync. Storage failures produce a visible warning and leave export available.

The homepage positions the product for independent professionals and small teams offering services to businesses. This audience was inferred from the existing discovery, website-building, and outreach workflows. Cape Town, Johannesburg, and Durban are illustrative locations in the fictional collection, not a live coverage claim.

The revised public journey removes unsupported customer counts, testimonials, accuracy claims, pricing promises, and inactive newsletter/contact actions. Availability and contact pages explain the current experience and link to existing project channels. Missing account configuration produces a useful availability screen at the original URL. Existing configured account routes remain, with callback and password reset handling added.

Live business discovery remains in the existing account workspace. Failed requests no longer silently return fictional businesses. Missing public business data stays unknown rather than receiving invented ratings, websites, or scores. Website generation is unavailable in the legacy dashboard until its integration is completed. Standalone components are retained for further integration.

## Security

Hardcoded provider credentials were removed from current source and deployment templates. Browser generation now uses a protected server endpoint, requires an authenticated account, and reads server-only environment variables. The old shared-history agent endpoint and credential diagnostic have been retired. See [generation configuration](GENERATION_SECURITY.md).

Old credentials must be treated as potentially exposed. Provider-side revocation has not been verified. Public Git history was not rewritten.

## Local review

Install with `npm ci`. When using an existing system Chromium installation, `PUPPETEER_SKIP_DOWNLOAD=true npm ci` avoids downloading an extra browser.

Build with `npm run build`, then start with `npm run start -- --hostname 0.0.0.0 --port 3000`. Run the production browser suite with `npx playwright test --config playwright.workspace.config.ts`. Set `PLAYWRIGHT_CHROMIUM_PATH` if Chromium is installed elsewhere. The tests block outbound browser traffic and use fictional data only.

The repository's existing build configuration skips lint and type validation. A successful production build therefore does not certify those checks. Broad lint, type-check and Jest failures predate this work and remain separately documented in the handoff. Focused new-flow checks and mocked security/account tests are required before reviewing this change.

## Deployment boundary

The repository-listed public Vercel URL returned `404 DEPLOYMENT_NOT_FOUND` during review. This is separate from the local build. The claimed custom domain could not be verified from the environment. Backend health checks also did not establish a working live service.

The revised app is delivered for branch review and local preview. No default-branch merge or production deployment is part of this change. No real outreach, customer-data access, paid generation, or provider-account changes were performed.

## Verification results

- Production build passed with no service credentials configured.
- Ten desktop/mobile browser cases passed against the production server. The layout sweep included 320, 390, 768, 1024, and 1440 pixel widths. Browser requests to external services were blocked.
- Fifteen focused tests passed for server generation security and authentication callbacks using mocked services.
- Five production HTTP assertions passed for unconfigured generation and Origin rejection. Same-origin unconfigured generation returns 503, while missing, external, wrong-port and forwarded-host spoofed origins return 403.
- New workspace and account/security code passed targeted ESLint checks. Diff whitespace checks passed.
- Full Jest ran with 70 passing and 23 failing tests. The three failing legacy suites concern API client behavior, Card expectations, and ErrorBoundary exports.
- Full TypeScript checking reports 168 errors. Full lint reports 632 errors. These broad checks remain red, and the build retains its pre-existing bypass configuration.
- Direct local-network HTTP returned the intended app with status 200. The Cloud preview uses port 3000. The environment lacks the restart-on-wake launcher, so its production server may need restarting after the environment sleeps.

The public Vercel check returned 404 using HTTP. The separate public browser navigation was blocked by certificate trust in the environment. The custom domain, connected account services, paid model generation, email delivery, provider-side revocation, and production hosting repair remain unverified.
