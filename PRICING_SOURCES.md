# Pricing Sources

Every per-token, prompt-caching, and batch rate used in `src/data/models.ts` traces to the official provider rate cards checked on **2026-12-18**.

## OpenAI
- GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- Prompt caching: 95% read discount on Astra ($0.40) and Sol ($0.10), 90% read discount on Luna ($0.01); 1.25x 5-min write multiplier; Batch API: 50% off — https://developers.openai.com/api/docs/pricing — checked 2026-12-18

## Anthropic
- Claude Fable 5.2: input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Prompt caching: write 1.25x (5-min TTL) / read $0.20 (Fable), $0.10 (Sonnet), $0.01 (Haiku) per 1M tokens; Batch API: 50% off — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18

## Google (Gemini)
- Gemini 4 Carbon: input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini 4 Hydrogen: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini 2.5 Flash-Lite: input $0.10 / output $0.40 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Prompt caching: read $0.20 (Carbon), $0.075 (Hydrogen), write free (1.0x until Jan 12, 2027); Batch API: 50% off — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18

## Mistral
- Mistral Large 4: input $1.36 / output $4.18 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Ministral 3 3B: input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Prompt caching: read $0.14 (Large 4), $0.015 (Small 4), $0.01 (Ministral 3 3B); Batch API: 50% off — https://docs.mistral.ai/inference/pricing — checked 2026-12-18

## DeepSeek
- DeepSeek V4 Pro (`deepseek-pro`, peak): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash (`deepseek-flash`, peak): input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash (off-peak, 50% discount): input $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- Prompt caching: read $0.044 (Pro peak), $0.006 (Flash peak), $0.003 (Flash off-peak) per 1M tokens; no separate Batch API (uses off-peak schedule) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18

## Together AI (Hosted Open-Weight)
- Llama 3.1 405B Instruct Turbo: input $3.50 / output $3.50 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-18
- GPT-OSS 120B: input $0.15 / output $0.60 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-18
- Llama 3.2 3B Instruct Turbo: input $0.06 / output $0.06 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-18
- Batch API: 50% off standard serverless pricing; prompt caching not applied (`null`) — https://www.together.ai/pricing — checked 2026-12-18