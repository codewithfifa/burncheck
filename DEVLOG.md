# Dev Log

## 2026-12-18 (Day 1)
- Initialized `burncheck` (Next.js App Router, TypeScript, Tailwind CSS, Zod, Vitest).
- Upgraded `@types/node` to v22 for clean `npm ci` resolution in GitHub Actions CI.
- Verified current December 2026 rates across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Together AI) in `PRICING_SOURCES.md`.
- Implemented sequential deterministic cost engine (`src/lib/cost-engine.ts`) and verified 8/8 passing tests in `tests/cost-engine.test.ts`.
## 2026-12-19 (Day 2)
- Built `src/components/WorkloadForm.tsx` supporting all 6 providers, multi-line editing, example presets, and `localStorage` persistence across reloads.
- Built `src/components/LeverChart.tsx` and `src/components/ResultsView.tsx` showing sequential lever savings, top-3 alternatives, >$1,000 Meterline callouts, and honest <$50 lean-stack messaging.
- Verified `lint`, `typecheck`, `test`, and production `next build` pass locally.
## 2026-12-19 (Day 2)
- Shipped `WorkloadForm`, `LeverChart`, `ResultsView`, and `PlainEnglishIntake` UI components in `src/components/`.
- Implemented server-side `/api/parse-workload` with Gemini/OpenAI JSON extraction, `validateAndSanitizeIntake`, IP rate limiting, and a hard daily USD spend ceiling (`<= $5/day`) in `src/lib/rate-limit.ts`.
- Verified `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` all pass with zero errors.