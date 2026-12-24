# Dev Log

## 2026-12-18 (Day 1)
- Initialized `burncheck` (Next.js App Router, TypeScript, Tailwind CSS, Zod, Vitest).
- Upgraded `@types/node` to v22 for clean `npm ci` resolution in GitHub Actions CI.
- Verified current December 2026 rates across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Together AI) in `PRICING_SOURCES.md`.
- Implemented sequential deterministic cost engine (`src/lib/cost-engine.ts`) and verified 8/8 passing tests in `tests/cost-engine.test.ts`.

## 2026-12-19 (Day 2)
- Shipped `WorkloadForm`, `LeverChart`, `ResultsView`, and `PlainEnglishIntake` UI components in `src/components/`.
- Implemented `localStorage` persistence via `useSyncExternalStore` and server-side `/api/parse-workload` with Gemini/OpenAI JSON extraction, `validateAndSanitizeIntake`, IP rate limiting, and a hard daily USD spend ceiling (`<= $5/day`).
- Verified `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` pass with zero errors.

## 2026-12-20 (Day 3)
- 0 coding hours (Sunday break; monitored customer outreach messages).

## 2026-12-21 (Day 4)
- Added 4 intake validation & rate-limit tests (`tests/intake.test.ts`), `PROMPTS.md`, and `MODEL_TIERS.md`.
- Implemented `/api/leads` backed by Supabase Postgres (`reports` table with RLS enabled) and Resend transactional emails.
- Built `/r/[id]` public shareable reports (stripping email/company/role) with `<Suspense>` for Next 16 Cache Components and dynamic `opengraph-image.tsx` cards.

## 2026-12-22 (Day 5)
- 0 coding hours (rested; waited on outreach replies).

## 2026-12-23 (Day 6)
- Granted `service_role` privileges on `public.reports` in Supabase; verified end-to-end report persistence and Resend email delivery.
- Deployed production build to `https://burncheckk.vercel.app` and configured Vercel production secrets.
- Verified Incognito end-to-end flow and PageSpeed score (100).
- Added `ARCHITECTURE.md`, `TESTS.md`, `LANDING_COPY.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `METRICS.md`, `RETRO.md`, `CUSTOMER_CONVERSATIONS.md`, screenshots, demo video, and updated `README.md`.
## 2026-12-24 (Final Verification)
- Verified public repo, live Vercel deployment in Incognito, and green CI ahead of Round 1 submission.
