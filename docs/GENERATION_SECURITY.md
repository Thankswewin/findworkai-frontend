# Generation configuration and credential cleanup

The public sample workspace works without AI credentials. AI requests return an unavailable response when generation or account configuration is missing. The browser never receives an OpenRouter key.

For an authenticated deployment, configure `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` on the server alongside the application's Supabase configuration. `/api/generate` validates the Supabase user with `auth.getUser()`, requires a same-origin browser POST, limits prompts and output tokens, and applies five requests per minute per user in the running process. The model comes from server configuration. The endpoint never accepts a provider key or model override from the browser. Production middleware applies this Origin check to the exact generation route so the browser adapter can reach it without a separate CSRF token. Other routes retain their existing CSRF behavior.

The legacy browser adapter ignores key and model arguments. Its streaming compatibility helper invokes the callback once after completion. Model comparison returns an explicit unavailable error without making duplicate requests under misleading model labels.

The rate limit is local to one server process. A deployment with multiple workers or serverless instances needs a shared quota store before relying on this as an account-wide usage limit. Provider billing limits remain separate. No paid provider requests were made during this repair.

The old `/api/ai-agent` route is unavailable because its singleton agent shared execution history across users. The public `/api/test-env` route no longer discloses credential prefixes or lengths.

Hardcoded OpenRouter values were removed from the current deployment configuration, environment template, and setup script. Downloaded deployment environment values were also removed from `.env.vercel`. Previously published credentials must be treated as potentially exposed. Provider-side revocation and rotation have not been verified. Git history was not rewritten, and deployment settings were not changed.

The generation tests mock all external services. They verify configuration and authentication failures, input limits, protected provider requests, error handling, rate limiting, the browser adapter, and retired endpoints. Production provider connectivity remains unverified.
