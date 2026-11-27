# Imported preview components

24 public registry components, fetched 2026-11-27: eight each from Magic UI, Aceternity UI and React Bits. This is a curated initial selection, not the complete upstream catalogs. `src/sleazy/imported-manifest.json` records official URLs and local files. Registry JSON preserves the fetched source and CSS metadata. `demo.tsx` files are local compositions, not upstream demos.

Magic UI: MIT license in `magicui/LICENSE.md`; code-copy bundles include this notice, the component, demo, utility and any required animation CSS. Official source: https://magicui.design/r/{name}.json.

React Bits: MIT + Commons Clause in `reactbits/LICENSE.md`. Used for rendered previews only; copy payloads point to https://reactbits.dev/r/{name}.json and never serialize local source. Do not publish these components as a source library. The existing React Bits Pro backdrop is not offered as a copyable card.

Aceternity: public registry components from https://ui.aceternity.com/registry/{name}.json, used for previews. Copy points to the official registry; redistribution permission has not been established. No paid blocks or templates were fetched. Terms: https://ui.aceternity.com/licence.

Compatibility change: moving-border initializes its SVG ref with null for React 19. Animation CSS from the Magic UI registry is included through src/app/imported.css. GSAP is installed for React Bits FadeContent. The shared preview wrapper replays on pointer entry; hover/click effects receive real pointer events and clicks still bubble to the copy card.

`python3 scripts/import-libraries.py` refreshes downloaded source and metadata; it does not regenerate the handwritten demo compositions. Review upstream changes when refreshing; the importer reapplies the React 19 ref fix and regenerates per-component animation CSS. Do not run this as part of a deployment build: builds use checked-in snapshots.

Libraries that still link to their own sites: AI SDK Agents, Circle Loaders, Base UI, Sonner, Vaul, cmdk, Motion. These do not yet have local imported galleries. Kibo uses the generic registry fallback. Main AI Elements, shadcn, Hatch and Text Loaders retain their existing local galleries.
