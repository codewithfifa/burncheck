# Dev Log

## 2026-12-18 (Day 1)
- Initialized `burncheck` (Next.js App Router, TypeScript, Tailwind CSS, Zod, Vitest).
- Upgraded `@types/node` to v22 for clean `npm ci` resolution in GitHub Actions CI.
- Verified current December 2026 rates across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Together AI) in `PRICING_SOURCES.md`.
- Implemented sequential deterministic cost engine (`src/lib/cost-engine.ts`) and verified 8/8 passing tests in `tests/cost-engine.test.ts`.