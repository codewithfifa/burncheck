# Build Log

## Day 1 — 2026-12-18
**Hours worked:** 2.5
**Shipped today:** Scaffolded Next.js + TypeScript + Tailwind repo (`burncheck`), configured GitHub Actions CI, created Zod workload & intake schemas, built a 6-provider December 2026 pricing catalog, and shipped the deterministic cost engine with 8 passing Vitest unit tests (including lever-interaction non-double-counting tests).
**Learned:** Vitest v5 requires `@types/node` v22+ for clean peer resolution, and computing caching/batch sequentially per routed segment prevents phantom double-counted savings.
**Stuck on:** Hit a TypeScript/Vitest module path resolution snag from nested folders and missing `vitest.config.ts`, resolved by fixing directory paths and alias config.
**Tomorrow:** Build the multi-line Workload Input form with `localStorage` persistence and the Results dashboard with lever breakdown chart.

## Day 2 — 2026-12-19
**Hours worked:** 3
**Shipped today:** Built the multi-line `WorkloadForm` with `localStorage` persistence via `useSyncExternalStore`, accessible `LeverChart` bar visualization, `ResultsView` (headline spend/savings cards, per-line breakdown, top-3 model comparison table, and honest <$50 / >$1,000 Meterline callouts), and updated landing page metadata.
**Learned:** Using `useSyncExternalStore` to subscribe to `localStorage` avoids both SSR hydration mismatches and React 19 `set-state-in-effect` lint errors.
**Stuck on:** Hit a brief missing-module build error before saving `LeverChart.tsx` and resolved it cleanly; also started developer outreach for the 3 required user conversations.
**Tomorrow:** Connect `/api/parse-workload` for Plain-English AI intake with Zod schema validation, inferred-field markers, manual fallback, IP rate limiting, and a hard daily spend cap.
## Day 2 — 2026-12-19
**Hours worked:** 4
**Shipped today:** Built the multi-line `WorkloadForm` (with `localStorage` persistence via `useSyncExternalStore`), accessible `LeverChart` visualization, `ResultsView` (headline cards, per-line breakdown, top-3 model options, and honest <$50 / >$1,000 Meterline callouts), plus the `/api/parse-workload` Plain-English AI intake endpoint with Zod validation, catalog sanitization, IP rate limiting, and a hard daily spend cap.
**Learned:** Using `useSyncExternalStore` avoids React 19 `set-state-in-effect` lint issues while keeping SSR hydration clean, and hiding results until the user reviews amber `Inferred` fields prevents silent bad assumptions.
**Stuck on:** Had a brief missing-component error while wiring `LeverChart`, fixed cleanly; continuing outreach on LinkedIn/chat for the 3 required LLM user conversations.
**Tomorrow:** Add automated unit tests for intake schema validation & rate limiting (`tests/intake.test.ts`), write `PROMPTS.md` and `MODEL_TIERS.md`, and set up Supabase + Resend for lead capture and shareable `/r/[id]` reports.
## Day 3 — 2026-12-20
**Hours worked:** 0
**Shipped today:** Took Sunday off from coding; waited on LinkedIn outreach responses for customer interviews.
**Learned:** Cold LinkedIn connection notes have slow turnaround over weekends, so I need warmer/real-time channels like Discord and dev groups.
**Stuck on:** Only 1 of my outreach contacts replied with detailed workflow notes so far.
**Tomorrow:** Push the intake unit tests, `PROMPTS.md`, and `MODEL_TIERS.md`, and build Supabase + Resend lead capture and shareable `/r/[id]` URLs.