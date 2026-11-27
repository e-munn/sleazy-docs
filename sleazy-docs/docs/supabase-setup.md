# Supabase and Vercel setup

Supabase project `sleazy-docs` (`tlsnwnodkmiusxznbnum`) is active in organization `main`, region us-east-1. Both migrations are applied: 7 libraries, 147 components, zero fabricated events. All 8 tables have RLS enabled; browser roles cannot read private preferences or invoke copy recording. Project URL and publishable key are saved locally. Server secret key, auth URL settings, OAuth provider credentials and Vercel deployment remain pending. The simplest path uses one Supabase project and one backend on sleazydocs.com. Inkling and Hatch send credentialed requests to that backend; auth cookies remain HttpOnly on the main hostname. Guest browsing/copying/settings work with browser storage if the backend is unavailable. Account sync is optional.

## 1. Create/connect the Supabase project

Create a project named Sleazy Docs in your Supabase organization, or connect the Supabase plugin in Codex so the project can be configured here. Pick a region close to your users and Vercel functions. Keep the database password in your password manager.

In the SQL Editor, run these files in order, once:

1. `supabase/migrations/202611270001_backend.sql`
2. `supabase/migrations/202611270002_catalog.sql`

The first creates tables and restricted server-only functions. The second seeds 147 catalog IDs; rerunning the catalog upsert preserves counts. When adding components, regenerate with `python3 scripts/catalog.py` and apply the generated catalog SQL. Once deployed, use a new migration for schema changes instead of rerunning the first file.

Copy Project URL, Publishable key, and Secret key from Project Settings > API/API Keys into the main app's Vercel environment variables using `.env.example` as the template. The secret key must only be available to the main backend. Older projects can use the anon key and service_role key in the corresponding variables.

## 2. Configure Supabase Auth URLs

Authentication > URL Configuration:

- Site URL: `https://sleazydocs.com`
- Redirect URL: `https://sleazydocs.com/auth/callback**`
- Local testing: `http://127.0.0.1:5174/auth/callback**`

The suffix permits the encoded `next` query; the app separately restricts destinations to the three site origins. All providers return through the main site, including sign-ins started on Hatch and Inkling. No Supabase callback entries for the two siblings are needed. Use 127.0.0.1 consistently for local testing.

Source: https://supabase.com/docs/guides/auth/redirect-urls

## 3. Google

1. Open https://console.cloud.google.com/auth/overview and select/create the project. Set the app name to Sleazy Docs and configure your support email and audience. Use External for public visitors. If still Testing, add your test Google accounts; publish before general access.
2. In Clients, create an OAuth client with type Web application. Set the JavaScript origin to `https://sleazydocs.com` (and `http://127.0.0.1:5174` for development). Use only basic identity scopes: openid, email, profile.
3. Copy the callback URL shown in Supabase Authentication > Sign In / Providers > Google. It is `https://tlsnwnodkmiusxznbnum.supabase.co/auth/v1/callback`. Put this exact URL under Google's Authorized redirect URIs. This is different from the app's `/auth/callback` route.
4. Copy Google's Client ID and Client Secret directly into the Supabase Google provider, enable it, and save. Do not paste the secret into chat or frontend environment variables.

Source: https://supabase.com/docs/guides/auth/social-sign-in/auth-google

## 4. GitHub

1. Open https://github.com/settings/applications/new to register an OAuth App. Name: Sleazy Docs. Homepage: `https://sleazydocs.com`.
2. Authorization callback URL: copy `https://tlsnwnodkmiusxznbnum.supabase.co/auth/v1/callback` from Supabase's GitHub provider. Leave Device Flow off.
3. Generate the client secret. Enter the Client ID and secret directly in Supabase Authentication > Sign In / Providers > GitHub. Enable and save.

Source: https://supabase.com/docs/guides/auth/social-sign-in/auth-github

## 5. Vercel

Use the root npm workspace as the deployment source, with three projects:

| Project | Root directory | Domain |
| --- | --- | --- |
| sleazy-docs | sleazy-docs | sleazydocs.com |
| inkling | text-loaders | inkling.sleazydocs.com |
| hatch | hatch | hatch.sleazydocs.com |

Enable inclusion of files outside each root directory so the shared `sleazy-docs` workspace package resolves. Install from the workspace root with `npm ci`; use each app's default Next.js build. Add the domain in each project's Domains settings and apply the DNS records Vercel displays. Main and Hatch projects already existed at inspection; Inkling still needs a project.

Set all three projects' `NEXT_PUBLIC_SITE_URL=https://sleazydocs.com`. Only the main project needs the three Supabase variables. Redeploy after changing public environment variables. Use the real sibling domains for cross-site auth testing: unrelated vercel.app preview origins are cross-site and browsers may block the main site's cookies there. A main-site preview can use its own NEXT_PUBLIC_SITE_URL plus an explicit Supabase callback entry; avoid using a production Supabase project for untrusted previews.

## Acceptance check after connection

- Browse and copy without signing in. Theme, taste, card size, order, copy mode and last gallery survive reload. `/resume` restores the last gallery without overriding explicit links.
- Copy a known component once: its public total increases once. Replaying an event UUID does not increase it again. Seeded popularity is used only as a sorting fallback/tiebreak; never shown as real totals.
- Sign in with Google and then GitHub in separate clean sessions. Verify return to the originating gallery, visible account email, reload, and session refresh. Test cancellation too.
- In a second browser, sign into the same account and verify tastes, preferences and personal history. Existing account preferences win on first merge; later writes use revision checks.
- Sign out and verify private taste/history state is cleared on all three sites when focused. Guest browsing continues.

Local automated verification: `node --test scripts/backend.test.mjs src/sleazy/copy.test.cjs scripts/validation.test.cjs` and workspace typechecks/build. Database tests use an isolated in-memory PostgreSQL runtime; they do not prove live OAuth or DNS configuration.

## Data and operational notes

`libraries` and `components` contain stable library-scoped IDs; `profiles` references Supabase Auth users. `visitors` ties a random HttpOnly cookie to optional account identity. `preferences` holds versioned choices. `copy_events` records successful copy actions, `component_totals` holds global totals, and `visitor_component_stats` holds personal counts. Old browser counts import as a personal baseline only. Ordinary browsing/page views are not added to copy popularity.

Tables have RLS enabled and no browser-role access. Validated Next endpoints use the secret server key and verified Supabase user identity. Copy events have UUID idempotency and a per-visitor 60/minute limit. This is lightweight abuse protection; someone deliberately creating new visitor cookies can evade that limit. Add infrastructure-level IP/bot limits if traffic warrants it. Local queue storage is best effort (up to 1,000 pending events); disabling/clearing browser storage can lose offline preferences or unsynced events. Signed-in state remains on the server.

Security advisor returned only informational RLS-without-policy notices. This is intentional: all table access is through the server-only backend, with no browser role policies. Reference: https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy
