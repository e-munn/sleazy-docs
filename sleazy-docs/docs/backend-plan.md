# Backend status

Updated 2026-11-27. Supabase was selected for the shared database and Google/GitHub authentication. See [the setup guide](supabase-setup.md) for migrations, exact environment variables, provider setup and Vercel deployment instructions.

Implemented locally: 147 stable library-scoped component IDs, authenticated server routes, anonymous visitor cookies, real copy totals, idempotent event ingestion, versioned preferences, guest-to-account merge, browser storage/offline queue, account UI and Google/GitHub OAuth handlers. Sign-in is optional. Seeds remain only sorting fallbacks, never displayed analytics.

The three domains are sleazydocs.com, inkling.sleazydocs.com and hatch.sleazydocs.com. All backend traffic and HttpOnly auth cookies are on the main hostname; sibling sites use exact-origin credentialed requests. Each origin retains a local fallback.

Verified locally: production build, workspace typechecks, database/validation/copy tests, account page fallback. Supabase project tlsnwnodkmiusxznbnum is now active; both migrations are applied and catalog counts/access restrictions verified remotely. Server secret key, auth URL configuration, OAuth provider credentials, DNS/deployment and real provider round trips remain pending. No production authentication success is claimed. Vercel CLI is authenticated; main and Hatch projects existed at inspection, Inkling was not listed.
