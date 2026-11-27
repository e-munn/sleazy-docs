# Sleazy Docs

Private source workspace for Sleazy Docs, Hatch UI, and Text Loaders.

## Run

Use Node.js 20.9+ and npm. Set `HUGEICONS_NPM_TOKEN` in your shell for the licensed private icon package; `.npmrc` references the environment variable and contains no token.

```sh
npm ci
npm run dev -w sleazy-docs
```

Sleazy Docs runs at http://127.0.0.1:5174. Hatch and Text Loaders are optional workspace demos on ports 5176 and 5175.

```sh
npm run build -w sleazy-docs
node sleazy-docs/scripts/library-directory.test.cjs
node sleazy-docs/scripts/validation.test.cjs
node sleazy-docs/scripts/traffic.test.mjs
```

Copy `sleazy-docs/.env.example` to `.env.local` inside that folder and configure Supabase for authenticated sync and shared copy counts. Never commit keys. Production secrets belong in Vercel environment settings.

## Deploy

Vercel project root: `sleazy-docs`; install dependencies from this npm workspace. The other projects use `hatch` and `text-loaders` as their project roots. Set the private icon token and backend environment variables through Vercel, not source control.

## Catalog and testing

`library-directory.json` contains 50 recognized libraries. `scripts/library-directory-seed.py` generates the idempotent Supabase catalog seed. Imported demos currently cover 14 libraries and 201 components.

AI test sessions must start with `?traffic=agent&test_run=RUN_ID`. The default visitor category is unmarked traffic, not proof of a human. Combined activity is shown with separate visitor and AI-test counts. See `sleazy-docs/docs/synthetic-user-testing.md` for the computer-use prompt.

## Library exports

`python3 scripts/prepare-github-libraries.py` prepares standalone demo/source folders under `github-ready/` without the Sleazy Docs dependency. These exports are not published automatically.

## License

This repository is private. Licensed third-party components retain their original terms. Do not publish the full workspace as an open-source library; the standalone exports exclude private app UI. Select a license for original library code before publishing those exports.
