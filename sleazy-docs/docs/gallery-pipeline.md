# Component gallery pipeline

The gallery adds 54 curated components across Base UI (6), Sonner (5), Vaul (3), cmdk (3), Motion (6), Circle Loaders (24), and Kibo UI (7). Together with the existing catalog, there are 201 stable component IDs. This is a curated selection, not an exhaustive mirror of every upstream library.

## Adding or refreshing components

1. Read the official example and check source availability and license. Prefer actual upstream component source or an installed official package.
2. Keep source under `src/components/gallery/<library>/`. Preserve upstream license notices. Write a compact, usable demo that demonstrates the actual component and fits a card.
3. Add its stable ID, source URL, license, source files, dependencies, usage and optional installation command to `src/sleazy/gallery-manifest.json`.
4. Run `npm run gallery:build`. This validates metadata and local files, generates lazy demo imports and source hashes, updates the catalog, and generates the additive gallery SQL migration. Review generated changes before applying a database migration; for subsequent releases create a new migration rather than rewriting an applied one.
5. Run `npm run typecheck`, backend tests, and a production build. Inspect the real preview, clipboard source/prompt, keyboard interaction, light/dark themes, and static/animated modes in the browser. Interactive controls must not accidentally trigger card copying. For switches, measure the thumb bounding box in both states: top and bottom insets must match, and the active end inset must match the opposite state. Use explicit flex centering, fixed track/thumb sizes and track padding; do not rely on button line-height for positioning. Repeat at S, M and L preview sizes.

`python3 scripts/import-gallery-source.py circle` refreshes the CC0 SVGs from the official page. `python3 scripts/import-gallery-source.py kibo` refreshes the selected public Kibo registry components. These commands download source; they do not execute it. Review upstream changes before rebuilding. The build regenerates `gallery-lock.json` hashes for review.

SVG previews use isolated image documents. React demos load lazily near the viewport. Copy bundles include declared source files, local UI dependencies, usage, dependencies and license information. Package demos use the real installed package with locally authored examples.

## Pending source import

AI SDK Agents remains pending: its website describes a free MIT collection, while available authenticated registry responses identify the retrieved components as Pro. No ambiguous source is redistributed. Its sidebar entry opens a local availability page. Confirm a public source and redistribution terms before importing.

## Animation coverage

Static mode pauses CSS animations and requests reduced motion from Motion components. Custom JavaScript animation loops in older imported demos still need component-specific pause adapters; reduced motion is not a universal pause mechanism. Copy feedback remains animated independently of the preview preference.

## Usage-aware ordering and shared links

The default Mine contains shadcn, AI Elements, Vercel UI SDK, Text Loaders and Motion. UI SDK uses `npm install @ui-sdk/react @ui-sdk/core` and includes interactive checkbox, toggle and tabs demos. Existing saved kits remain personal; add UI SDK from its library link when needed. The group name and Command-0 open its combined gallery. Individual libraries and combined views use stable component IDs for personal usage, copy feedback and ranking; equal names never share history. Personal usage leads Auto, optional AI suggestions refine ties, and global totals provide popularity ordering when the backend is configured.

Curated invite links use `/?preset=shadcn,ai-elements,inkling,motion&name=For%20Alex`. A new visitor receives these libraries as Mine. Returning visitors retain Mine and receive a separate named kit. Unknown library IDs are ignored. `?libraries=...&kit=...` selects an All view without importing a kit.

AI requests share the database ledger in `20261127211551_ai_budget.sql`: $1 per UTC calendar month, at most 10 attempts per UTC day, a nonrefundable cent reserved per attempt across ordering and naming. This is an application inference allowance, not a cap on Vercel hosting or unrelated API usage. The fixed model/provider and 12KB input/1,024 output token limits stay well below a cent at the checked 2026-11-27 Groq GPT OSS 20B rates; review the reservation if provider prices change. There are no SDK retries or provider fallbacks. Set `SLEAZY_AI_ENABLED=true` only after backend credentials and the AI Gateway credential work. Missing credentials or budget storage disables AI calls.

Ordering needs five copies across two components, and five more copies since the prior attempt. At 50+ copies over seven days it may refresh daily; at 15–49 copies every three days; below that weekly. A per-user daily guard also applies across different library/group scopes. Cache results in the database and browser; local usage sorting remains available with no AI. Attempts, including failed requests, consume their reservations. Library names are cached for 90 days and use the same spending allowance.
