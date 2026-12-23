# System Architecture — BurnCheck by Meterline

## System Diagram

```text
+-------------------------------------------------------------------+
|                        Browser (Next.js App)                      |
|  PlainEnglishIntake -> WorkloadForm (localStorage) -> ResultsView |
|                              |                             |      |
+------------------------------|-----------------------------|------+
                               | POST /api/parse-workload    | POST /api/leads
                               v                             v
+----------------------------------------+    +----------------------------------+
|  /api/parse-workload (Server Route)    |    |  /api/leads (Server Route)       |
|  - IP Rate Limit (8 req / 15 min)      |    |  - IP Rate Limit (5 req / 15m)   |
|  - Hard Daily Spend Cap (<= $5/day)    |    |  - Zod Input Validation          |
|  - 12s AbortController Timeout         |    |  - Re-runs optimizeWorkload()     |
|  - Gemini 3.5 Flash-Lite (JSON mode)   |    |  - Inserts into Supabase         |
|  - Zod + Catalog Sanitizer + Fallback  |    |  - Sends email via Resend        |
+----------------------------------------+    +----------------------------------+
                                                             |
                                                             v
                                              +----------------------------------+
                                              |  Supabase Postgres (reports)     |
                                              |  RLS enabled, service_role only  |
                                              +----------------------------------+
                                                             |
                     +---------------------------------------+
                     | GET /r/[id] (Server Component + Suspense)
                     | GET /r/[id]/opengraph-image (next/og ImageResponse)
                     v
        Public Shareable Report (email, company, role stripped)