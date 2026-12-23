# Product Metrics — BurnCheck by Meterline

Because BurnCheck is a top-of-funnel lead-generation tool that an engineering team only runs a few times a year (around budget reviews or new feature launches), **Daily Active Users (DAU) is the wrong metric**. Returning daily would mean the user didn't get a clear answer on their first visit.

## North Star Metric
**Qualified High-Savings Leads Created per Week** (saved reports with a valid work email where identified monthly savings ≥ **$1,000/month**).

**Why:** Raw traffic and raw calculations include $5/month hobby projects that will never buy committed API capacity. Qualified high-savings leads directly measure whether BurnCheck attracts teams with real API bills *and* earns enough trust for them to hand over their email and consider a Meterline call.

## 3 Input Metrics That Drive It
1. **Visitor-to-Calculation Rate** (`% of landing visitors who complete at least one cost audit`): Measures how well the hero copy, Plain-English AI intake, and manual form remove token-estimation friction.
2. **High-Spend Lead Capture Rate** (`% of audits showing ≥ $1,000/mo savings that submit an email`): Measures output credibility—if engineers distrust the benchmarks or caching math, they screenshot and bounce without submitting an email.
3. **Shareable Report Viral Multiplier** (`clicks on "Audit Your Own Stack →" from /r/[id]` per saved report): Measures whether the privacy-stripped public URL and dynamic OG savings card bring in peer engineering teams at $0 CAC.

## What I Would Instrument First
Before adding complex dashboards, I would instrument a 5-event funnel (PostHog or a lightweight Supabase `events` table):
1. `intake_parsed` (`success | fallback | manual_only`, plus count of `inferredFields`)
2. `calculation_completed` (bucketed by `currentSpend` and `monthlySavings`: `<$50`, `$50–$999`, `>=$1000`)
3. `lead_saved` (`intent`: `save_report | meterline_call | price_alert`)
4. `public_report_viewed` (`/r/[id]`)
5. `public_report_cta_clicked` (`/r/[id]` → `/`)

The very first query I'd check is **step 2 → step 3 drop-off** specifically inside the `>=$1000` bucket.

## What Number Would Make Me Change Direction
- **If High-Spend Lead Capture Rate stays below 5%** across 200+ calculations ≥ $1,000/mo, engineers are using the math and leaving because they don't trust the model downgrade enough to book a call. **Pivot:** Build the *Live Spot-Check* bonus feature (run 1 real prompt side-by-side on current vs. recommended model) before asking for email.
- **If > 40% of AI Intake users abandon before clicking Calculate** (or manually overwrite every field), free-text parsing is adding friction instead of saving time—**Pivot:** Replace free-text intake with 4 one-click architecture templates (*Support RAG*, *Batch Extraction*, *Coding Assistant*, *Multi-Step Agent*).