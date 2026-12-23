# Build Log

## Day 1 — 2026-12-18
**Hours worked:** 2.5
**Shipped today:** Scaffolded Next.js + TypeScript + Tailwind repo (`burncheck`), configured GitHub Actions CI, created Zod workload & intake schemas, built a 6-provider December 2026 pricing catalog, and shipped the deterministic cost engine with 8 passing Vitest unit tests (including lever-interaction non-double-counting tests).
**Learned:** Vitest v5 requires `@types/node` v22+ for clean peer resolution, and computing caching/batch sequentially per routed segment prevents phantom double-counted savings.
**Stuck on:** Hit a TypeScript/Vitest module path resolution snag from nested folders and missing `vitest.config.ts`, resolved by fixing directory paths and alias config.
**Tomorrow:** Build the multi-line Workload Input form with `localStorage` persistence, the Results dashboard, and the Plain-English AI intake endpoint.

## Day 2 — 2026-12-19
**Hours worked:** 4
**Shipped today:** Built the multi-line `WorkloadForm` (with `localStorage` persistence via `useSyncExternalStore`), accessible `LeverChart` visualization, `ResultsView` (headline spend/savings cards, per-line breakdown, top-3 model options, and honest <$50 / >$1,000 Meterline callouts), plus `/api/parse-workload` for Plain-English AI intake with Zod schema validation, catalog sanitization, inferred-field badges, manual fallback, IP rate limiting, and a hard `<= $5/day` spend cap.
**Learned:** Using `useSyncExternalStore` avoids React 19 `set-state-in-effect` lint errors while keeping SSR hydration clean, and hiding results until the user reviews amber `Inferred` fields prevents silent bad assumptions.
**Stuck on:** Hit a brief missing-module build error before saving `LeverChart.tsx` and resolved it cleanly; cold LinkedIn outreach for the 3 customer conversations had slow replies.
**Tomorrow:** Take Sunday off to wait on outreach replies, then add intake tests, `PROMPTS.md`, `MODEL_TIERS.md`, and Supabase + Resend integration.

## Day 3 — 2026-12-20
**Hours worked:** 0
**Shipped today:** Took Sunday off from coding; waited on outreach replies for customer conversations.
**Learned:** Cold LinkedIn connection notes convert slowly over weekends, so active developer communities like Reddit and Discord get faster responses.
**Stuck on:** Waiting on developer replies for the 3 required customer conversations.
**Tomorrow:** Push intake unit tests, `PROMPTS.md`, `MODEL_TIERS.md`, and build Supabase + Resend lead capture and shareable `/r/[id]` URLs.

## Day 4 — 2026-12-21
**Hours worked:** 3.5
**Shipped today:** Added 4 intake validation & rate-limit tests (`tests/intake.test.ts`), `PROMPTS.md`, `MODEL_TIERS.md`, Supabase server client, `/api/leads` (with IP rate limiting, server-side deterministic recalculation, and Resend email delivery), `LeadCaptureForm`, privacy-stripped `/r/[id]` public report page, and dynamic `/r/[id]/opengraph-image` PNG generator. Conducted Customer Conversations #1 (Kenroz / Kero API founder) and #2 (OpenCode + Ollama/Gemini developer).
**Learned:** Next.js 16 `cacheComponents: true` rejects `export const dynamic = "force-dynamic"` and requires wrapping uncached Server Component DB fetches inside `<Suspense>`, plus awaiting `params` as a `Promise`.
**Stuck on:** Hit `Error: permission denied for table reports` when testing Supabase inserts locally late in the evening.
**Tomorrow:** Rested on Day 5, then resolve Supabase permissions, deploy live to Vercel, and finish all remaining documentation.

## Day 5 — 2026-12-22
**Hours worked:** 0
**Shipped today:** Rested after evening fatigue; paused coding for the day.
**Learned:** Pacing a 6-day build requires stepping back when tired rather than pushing rushed late-night commits.
**Stuck on:** `permission denied for table reports` on Supabase remained open until the morning, and securing a 3rd developer interview was slow.
**Tomorrow:** Fix Supabase permissions, deploy to Vercel, verify live AI intake + `/r/[id]` in Incognito, run PageSpeed audit, and write all remaining docs.

## Day 6 — 2026-12-23
**Hours worked:** 4.5
**Shipped today:** Resolved Supabase `service_role` privileges (`grant all on table public.reports to service_role`), deployed to `https://burncheckk.vercel.app`, configured all Vercel production environment variables and redeployed, verified end-to-end Incognito flow (AI intake → edit → calculate → email/DB save → privacy-stripped `/r/[id]`), achieved a 100 mobile PageSpeed score, captured 3+ screenshots and a full walkthrough video, and added `ARCHITECTURE.md`, `TESTS.md`, `LANDING_COPY.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md`, `RETRO.md`, `CUSTOMER_CONVERSATIONS.md`, and updated `README.md`.
**Learned:** Supabase's current Postgres defaults do not automatically grant `service_role` privileges on newly created `public` tables with RLS enabled, and Vercel requires a fresh redeploy after saving new environment variables.
**Stuck on:** Getting a 3rd real developer conversation completed in time; documented real conversations transparently without padding.
**Tomorrow:** Run a final Incognito verification pass, add a 3rd developer conversation if a reply comes in tonight, confirm green CI, and submit Round 1.
