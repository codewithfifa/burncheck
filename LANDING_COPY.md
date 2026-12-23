# Landing Page Copy — BurnCheck by Meterline

## Hero Headline (8 words — limit ≤ 10)
Stop paying frontier prices for routine LLM calls.

## Subheadline (21 words — limit ≤ 25)
Audit your OpenAI, Claude, Gemini, Mistral, DeepSeek, and open-weight workloads in 30 seconds—with real caching, batching, and routing math.

## Primary CTA Copy
Calculate Exact Savings →

*(Secondary AI intake CTA: `Fill Form with AI` | Post-results lead CTA: `Save Report & Book Meterline Call` / `Email Me & Create Public Link`)*

## Social Proof Block *(MOCKED — for Product Hunt / launch preview only)*
> **[MOCKED SOCIAL PROOF — NOT REAL TESTIMONIALS]**
> *"We were sending 300k support triage calls a month to a flagship model out of habit. BurnCheck showed us in two minutes that switching our tagger plus turning on prompt caching cut our bill by 71% without touching quality."*
> — **Priya N., VP Engineering at FinStack (Mocked)**
>
> *"Most calculators invent fake savings. BurnCheck told me my 3B pipeline was already optimal and only flagged price alerts—that honesty made me trust it immediately."*
> — **Daniel K., Indie Founder (Mocked)**

## Frequently Asked Questions (5 Questions)

1. **Is my data stored?**
   No account is required, and your workload inputs stay in your browser's `localStorage` until you choose to save and email a report. If you generate a shareable public link (`/r/[id]`), your email address, company name, and role are stripped out—only anonymized models, volumes, and savings are shown.

2. **How accurate is this?**
   Every calculation is deterministic TypeScript using official provider per-token, prompt-caching, and batch rates checked on December 18, 2026 (`PRICING_SOURCES.md`). Levers are applied sequentially so caching or batch discounts are never double-counted on a model you just replaced.

3. **Do I have to share my prompts or API keys?**
   Never. Even if you use the optional plain-English description box, only your short workload summary (e.g., *"40k chats/month"*) is parsed—we never ask for production prompts, user data, or provider API keys.

4. **Will downgrading hurt my product quality?**
   You control the quality bar per workload (`Must stay frontier`, `Good enough is fine`, or `Cheapest that works`), and each model tier is mapped per task type against public leaderboards (Artificial Analysis, LMArena, Vals Index) documented in `MODEL_TIERS.md`. For complex tasks, BurnCheck recommends splitting only routine queries via routing rather than blindly swapping everything.

5. **What does Meterline actually do if I save over $1,000/month?**
   Meterline sells committed-use API capacity at a flat 20% discount off list prices and runs an automated routing gateway that sends easy requests to smaller models while keeping hard edge cases on frontier models.