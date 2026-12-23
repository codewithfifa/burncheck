# Go-To-Market Plan — BurnCheck by Meterline

## Exact Target User
**Head of Engineering or CTO at a Series A B2B SaaS company** (15–60 employees, $2,000–$25,000/month LLM API spend). They are past prototype stage—their AI features are in production—but they do not yet have a dedicated ML Infrastructure team optimizing model routing or committed capacity.

## The Moment They Need This Tool
Two days after month-end close, the CFO or founder asks in Slack why the OpenAI/Anthropic bill jumped 45% month-over-month after shipping a new support copilot or document-extraction job. The engineering lead opens Google and searches `"reduce OpenAI API cost"`, `"Claude prompt caching savings calculator"`, or `"cheaper alternative to GPT-4 for classification"`. They have 15 minutes before a sprint planning meeting and want concrete numbers, not a sales demo.

## Where They Spend Time Online
- **Newsletters:** *The Pragmatic Engineer*, *TLDR AI*, *Latent Space*
- **Communities & Slacks:** Rands Leadership Slack (`#management`, `#ai-infra`), MLOps Community Slack, Hacker News (`Ask HN` / `Show HN`)
- **Discord Servers:** LangChain, Together AI, Anthropic/OpenAI developer servers
- **X (Twitter):** AI infrastructure & eval lists (engineers sharing token-cost teardowns and benchmark tables)

## Getting the First 100 Users in 30 Days ($0 Paid Budget)
- **Days 1–7 (Launch Spike):** Ship a **Show HN** post (*"Show HN: BurnCheck – Deterministic LLM cost audit across 6 providers without double-counting"*) and a **Product Hunt** launch using an interactive two-line default preset (`$5,200 → $480/mo`) so visitors see real output in under 10 seconds.
- **Days 8–14 (Data Teardown):** Publish a technical teardown on Dev.to and Substack (*"We audited 10 common RAG and ticket-tagging stacks—why prompt caching after model downgrades saves less than you think"*), embedding links to pre-filled BurnCheck audits.
- **Days 15–21 (High-Intent Community Replies + Warm Audits):** Monitor `r/OpenAI`, `r/SaaS`, `r/LocalLLaMA`, and Hacker News daily for posts complaining about API bills; reply with genuine math and a link to verify their own numbers. Send 30 targeted cold emails/DMs to Series A CTOs offering a custom pre-filled `/r/[id]` link modeling their public AI feature.
- **Days 22–30 (Shareable OG Loop):** Prompt high-savings users to share their privacy-stripped `/r/[id]` link (whose Open Graph card highlights annual savings) in Slack/X engineering channels.

## One Distribution Channel Only Meterline Could Use
**Meterline’s own committed-capacity sales pipeline and gateway waitlist.** Every inbound prospect, waitlist signup, or customer in quarterly capacity negotiations receives a personalized `/r/[id]` report showing both their self-serve list-price savings and the extra 20% Meterline committed-capacity discount—turning BurnCheck into an interactive ROI leave-behind that competitors without bulk committed capacity cannot match.

## What Good Week-1 Numbers Look Like
- **350** unique visitors
- **140** completed workload calculations (**40%** visitor-to-calc rate)
- **25** saved/emailed reports (**18%** calc-to-lead rate)
- **6** high-savings reports (≥ $1,000/mo savings identified)
- **2–3** Meterline discovery calls booked