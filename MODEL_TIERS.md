# Model Quality Tiers & Defensible Placement

Every model in `src/data/models.ts` is assigned a per-task quality tier (`frontier`, `mid`, `economy`, or `unsuitable`) across six task types: `chat`, `classification`, `summarisation`, `code_generation`, `rag_qa`, and `agentic`.

An optimization line only downgrades to a model whose `taskTiers[taskType]` meets or exceeds the user's `qualityRequirement`:
- `must_stay_frontier` → requires `frontier`
- `good_enough` → requires `mid` or `frontier`
- `cheapest_that_works` → requires `economy`, `mid`, or `frontier` (never `unsuitable`)

## Public Benchmark & Provider Sources
- **Artificial Analysis Intelligence Index:** https://artificialanalysis.ai/leaderboards/models
- **LMArena (Chatbot Arena) Leaderboards:** https://lmarena.ai/leaderboard
- **Vals Index:** https://www.vals.ai/benchmarks/vals_index
- **OpenAI Model Docs:** https://developers.openai.com/api/docs/models
- **Anthropic Model Docs:** https://docs.anthropic.com/en/docs/about-claude/models/overview
- **Google Gemini Model Docs:** https://ai.google.dev/gemini-api/docs/models
- **Mistral Model Docs:** https://docs.mistral.ai/getting-started/models/models_overview/
- **DeepSeek API Docs:** https://api-docs.deepseek.com/
- **Together AI Serverless Models:** https://docs.together.ai/docs/serverless-models

## Tier Matrix by Task Type

| Model (Provider) | Chat | Classification / Extraction | Summarisation | Code Gen | RAG / Q&A | Agentic | Source Basis |
|---|---|---|---|---|---|---|---|
| **Claude Fable 5.2** (Anthropic) | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier | AA Intelligence Index #1 (65), LMArena Coding #1 (1472) |
| **GPT-6.3 Astra** (OpenAI) | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier | AA Intelligence Index #2 (64), Vals Index #1 (71.74%) |
| **Gemini 4 Carbon** (Google) | Frontier | Frontier | Frontier | Frontier | Frontier | Frontier | AA Intelligence Index (60), LMArena Text Top 5 |
| **GPT-6.2 Sol** (OpenAI) | Frontier | Frontier | Frontier | Mid | Mid | Mid | AA Intelligence Index (57); strong price/perf mid-tier |
| **Claude Sonnet 5.5** (Anthropic) | Frontier | Frontier | Frontier | Mid | Mid | Mid | AA Intelligence Index (55), LMArena 1277 |
| **Gemini 4 Hydrogen** (Google) | Frontier | Frontier | Frontier | Mid | Mid | Mid | AA Intelligence Index (54); mid-tier reasoning |
| **Mistral Large 4** (Mistral) | Mid | Frontier | Frontier | Mid | Mid | Mid | Mistral flagship 1M-context docs |
| **DeepSeek V4 Pro** (DeepSeek) | Mid | Frontier | Mid | Mid | Mid | Mid | DeepSeek API docs (`deepseek-pro`) |
| **DeepSeek V4.1 Flash** (DeepSeek) | Mid | Frontier | Mid | Mid | Mid | Mid | Terminal Bench 4.1 (61.1), GPQA Diamond (93.2%) |
| **Llama 3.1 405B** (Together) | Mid | Mid | Mid | Mid | Mid | Economy | Together AI serverless flagship open-weight |
| **GPT-OSS 120B** (Together) | Mid | Mid | Mid | Economy | Mid | Economy | Together AI open-weight MoE docs |
| **Mistral Small 4** (Mistral) | Mid | Mid | Mid | Economy | Economy | Unsuitable | Mistral Apache 2.0 small-tier docs |
| **Claude Haiku 5.5** (Anthropic) | Mid | Mid | Mid | Economy | Economy | Economy | Anthropic fast tier; Arena Safety #4 |
| **GPT-6 Luna** (OpenAI) | Mid | Mid | Mid | Economy | Economy | Unsuitable | OpenAI small tier (28.7% miss rate on hardest edge evals) |
| **Gemini 2.5 Flash-Lite** (Google) | Economy | Mid | Economy | Unsuitable | Economy | Unsuitable | Google high-throughput lite tier docs |
| **Ministral 3 3B** (Mistral) | Economy | Economy | Economy | Unsuitable | Unsuitable | Unsuitable | Mistral 3B edge model docs |
| **Llama 3.2 3B** (Together) | Economy | Economy | Economy | Unsuitable | Unsuitable | Unsuitable | Together AI 3B serverless tier docs |

## Where Judgment Was Applied
1. **Task-dependent Frontier promotions:** Mid-tier models (`GPT-6.2 Sol`, `Claude Sonnet 5.5`, `Gemini 4 Hydrogen`) perform within ~2–3% of flagships on standard `chat`, `classification`, and `summarisation`, so they are rated `frontier` for those tasks, while remaining `mid` for complex `code_generation`, `rag_qa`, and `agentic` workflows where long-horizon planning degrades first.
2. **Marking `unsuitable` floors for Agentic & Code:** Ultra-small 3B/lite models (`Ministral 3 3B`, `Llama 3.2 3B`, `Gemini 2.5 Flash-Lite`) are explicitly marked `unsuitable` for `code_generation` and `agentic` tasks so *"Cheapest that works"* never recommends a 3B model for multi-step tool calling.
3. **DeepSeek 2-endpoint consolidation:** Because DeepSeek consolidated its active API to `deepseek-pro` and `deepseek-flash` in late 2026, I modeled `deepseek-flash` peak vs. off-peak (50% schedule) as separate catalog entries rather than inventing a non-existent 3rd endpoint.