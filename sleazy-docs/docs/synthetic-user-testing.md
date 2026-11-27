# Synthetic usability and demand test

Production copy tracking was verified on November 27, 2026: a browser copy of shadcn/button reached Supabase with traffic_kind=agent and the matching test_run. Continue recording results locally; UI-only testing cannot prove every event reached the database. Synthetic choices are a task-dependent prior, not measured human popularity.

## Copy into Codex on the test machine

Use Codex computer use to test https://sleazydocs.com/about?traffic=agent&test_run=qa_20261127 as a synthetic usability study. Work through the visible UI. Do not edit application code, call analytics APIs, write to Supabase, or fabricate interactions. Use an isolated browser profile with no personal browsing data. Do not create accounts or send messages.

Run two sessions for each persona below, up to four minutes per session. In the second session choose a different realistic project and search vocabulary. Record the actual tasks before starting, rather than changing them to fit whatever appears first.

1. Indie SaaS developer: signup, settings, dashboard, forms, tables.
2. AI product developer: chat, prompt input, streaming, attachments, tool results.
3. Product designer: polished navigation, menus, dialogs, restrained transitions.
4. Marketing developer: landing page sections, cards, tasteful animation and loading states.
5. Accessibility-focused developer: keyboard navigation, clear focus, readable controls, reduced-motion preferences.
6. Beginner: find a simple button/input/loading indicator and understand how to use it with a coding agent.

Start each session at About. Try entering the product, navigating Mine and individual libraries, searching, comparing candidates, copying useful components, copying a taste kit, and opening a source-repository link when relevant. In two sessions try adding Mantine or Chakra UI; distinguish recognition of the library from availability of imported component demos. Include one genuinely unfamiliar library found through its official documentation to exercise the unknown-library fallback.

Before choosing, inspect at least three relevant candidates when available. Vary the first library visited and sort mode across sessions to reduce default-order bias. Never click every card, repeatedly copy the same component to inflate counts, or pick solely because a component ranks first. Record retries separately. Every session must begin with `?traffic=agent&test_run=YOUR_RUN_ID`; use a unique alphanumeric/underscore/hyphen run ID. This explicitly tags subsequent copies in that browser, including navigation into a kit. End testing with `?traffic=visitor` or close the isolated profile. Untagged automation cannot reliably be distinguished from human browsing.

Keep a local CSV with: run_id, synthetic=true, session_id, persona, task, timestamp, library_id_or_observed_name, component_id_or_observed_name, action, result, reason, observed_position. Only use stable IDs if actually exposed; otherwise retain observed names and URLs without guessing. Distinguish viewed, considered, preview-interacted, copy-attempted, copy-confirmed, source-opened, and abandoned. Count at most one useful copy per component per session for the demand estimate.

Save a Markdown report with screenshots of concrete bugs; reproduction steps; usability findings; library coverage; candidate exposure counts; unique useful copies; and blocked tasks. Compute library and component share of useful copies, plus selection rate among considered candidates. Give personas equal weight initially and show how rankings change under a SaaS-heavy versus AI-heavy mix. Mark missing exposure as unknown rather than zero interest. Label all rankings “synthetic estimated demand”; do not present them as live traffic, human preference, or statistically representative popularity.

Finish with the five fixes most likely to improve task completion. Do not claim Supabase logging works unless an authorized database verification is provided separately.
