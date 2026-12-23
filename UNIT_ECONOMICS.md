# Unit Economics — BurnCheck by Meterline

## Value of a Converted Customer
Assume Meterline targets teams spending an average of **$6,000/month** at list API prices ($72,000/year). After BurnCheck's routing and optimization, Meterline procures bulk committed capacity from providers at an estimated **35% wholesale discount** and sells to the customer at a **flat 20% discount off list**:
- **Average Monthly Billing / Customer:** ~$4,800–$5,000/month → **$60,000 ACV**
- **Meterline Gross Margin:** **18%** net spread after infrastructure/gateway routing overhead (~$900/mo gross profit)
- **Annual Gross Profit per Customer:** **$10,800 / year**
- **Customer Lifetime Value (LTV):** Assuming a 24-month average retention (2-year contract + expansion), **LTV = $21,600**

## Customer Acquisition Cost (CAC) by Channel
1. **Product Hunt / Show HN / Teardown Content (Organic):** ~20 hours of engineering/founder writing time ($1,500 amortized) drives ~150 saved leads → **$10/lead**. If **4%** of saved leads convert to customers, marketing CAC = **$250**, plus **~$600** sales-engineering call time per closed deal = **$850 CAC**.
2. **Targeted Outbound CTO Audits (Pre-filled `/r/[id]` Links):** ~15 hours of SDR research ($900) → 30 high-intent saved reports → **$30/lead**. At an **8%** close rate, outbound CAC = **$375 + $600 AE closing = $975 CAC**.
3. **Meterline Waitlist / Gateway Pipeline:** Near-zero marketing spend; **$400** sales-assisted closing cost = **$400 CAC**.
- **Blended CAC:** **~$800–$900** → **LTV : CAC ≈ 24 : 1**, with CAC payback in **~1 month** of gross profit.

## Funnel Conversion Rates Required for Profitability
Assuming steady-state organic traffic generates **1,000 completed calculations/month**:
- **15%** enter email to save their report = **150 saved leads/month**
- **30%** of saved leads represent >$1,000/month savings = **45 high-savings leads/month**
- **25%** of high-savings leads book a Meterline call = **~11 calls booked/month**
- **20%** of calls convert to paying customers = **~2.2 new customers/month** (overall **report → paying customer = 0.22%**; **saved lead → paying customer = 1.5%**)

Tool running costs are tiny (~$30/mo Gemini intake cap + $25 Supabase/Resend + ~$2,000/mo allocated founder/content time = **~$2,055/mo**). Even **1 customer closed every 5 months** ($10,800/yr gross profit) covers total tool overhead—meaning at **2.2 customers/month**, BurnCheck is cash-positive from Month 1.

## What Must Be True to Drive $1M ARR in 18 Months
- At **$60,000 ACV**, **$1,000,000 ARR** requires **17 active paying customers** (or ~20 signed over 18 months accounting for ramp and ~15% churn).
- Accounting for a 3-month enterprise sales cycle (15 closing months inside an 18-month window), BurnCheck must source **~1.35 new customers/month**.
- Working backward at **20% call → close** and **20% high-savings-lead → call** (4% close rate on >$1k leads): we need **~34 high-savings leads/month** → **~115 total saved reports/month** → **~770 completed calculations/month** (~2,000 monthly visitors).
- **4 Core Conditions Required:** (1) sustained 2,000+ monthly organic visitors via SEO, community teardowns, and the `/r/[id]` OG sharing loop; (2) ≥ 15% post-results email capture; (3) ≥ 25% of leads spending ≥ $1k/mo; and (4) Meterline's routing gateway reliably delivers the promised 20% savings with negligible latency.