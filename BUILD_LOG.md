# Build Log

## Day 1 — 2026-12-18
**Hours worked:** 2.5
**Shipped today:** Scaffolded Next.js + TypeScript + Tailwind repo (`burncheck`), configured GitHub Actions CI, created Zod workload & intake schemas, built a 6-provider December 2026 pricing catalog, and shipped the deterministic cost engine with 8 passing Vitest unit tests (including lever-interaction non-double-counting tests).
**Learned:** Vitest v5 requires `@types/node` v22+ for clean peer resolution, and computing caching/batch sequentially per routed segment prevents phantom double-counted savings.
**Stuck on:** Hit a TypeScript/Vitest module path resolution snag from nested folders and missing `vitest.config.ts`, resolved by fixing directory paths and alias config.
**Tomorrow:** Build the multi-line Workload Input form with `localStorage` persistence and the Results dashboard with lever breakdown chart.