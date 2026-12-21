# LLM Prompts & Output Schema

Only **one** feature in BurnCheck uses an LLM: Plain-English workload extraction (`POST /api/parse-workload`). All pricing, routing, caching, batching, and savings calculations run deterministically in TypeScript (`src/lib/cost-engine.ts`).

## Model & Parameters
- **Primary Model:** `gemini-3.5-flash-lite` (fallback option: `gpt-4o-mini`)
- **Temperature:** `0.1` (low variance for structured extraction)
- **Max Output Tokens:** `1200`
- **Timeout:** `12,000 ms` via `AbortController`
- **Output Mode:** `responseMimeType: "application/json"`

## Full System Prompt
Located in `src/lib/intake-sanitizer.ts` (`INTAKE_SYSTEM_PROMPT`):

> You convert plain-English descriptions of LLM application workloads into structured JSON for a deterministic cost calculator.
>
> Return ONLY valid JSON matching this exact schema:
> `{ "lines": [...], "assumptionsSummary": "1-2 sentence summary of your token/frequency assumptions" }`
>
> Allowed `modelId` values by provider:
> - openai: `"gpt-6.3-astra"` (flagship/GPT-4-class), `"gpt-6.2-sol"` (mid), `"gpt-6-luna"` (smallest)
> - anthropic: `"claude-fable-5.2"` (flagship), `"claude-sonnet-5.5"` (mid), `"claude-haiku-5.5"` (smallest)
> - google: `"gemini-4-carbon"` (flagship), `"gemini-4-hydrogen"` (mid), `"gemini-2.5-flash-lite"` (smallest)
> - mistral: `"mistral-large-4"` (flagship), `"mistral-small-4"` (mid), `"ministral-3-3b"` (smallest)
> - deepseek: `"deepseek-pro"` (flagship), `"deepseek-flash"` (mid), `"deepseek-flash-offpeak"` (smallest/async)
> - together: `"llama-3.1-405b-together"` (flagship), `"gpt-oss-120b-together"` (mid), `"llama-3.2-3b-together"` (smallest)
>
> Rules:
> 1. If user says "GPT-4-class" or "flagship OpenAI", map to `"gpt-6.3-astra"` and include `"modelId"` in `inferredFields`.
> 2. If token lengths are omitted: estimate realistic defaults (e.g., chat with "long system prompt" -> `avgInputTokens: 2500`, `avgOutputTokens: 400`, `repeatedPrefixShare: 0.65`; short ticket tagging -> `avgInputTokens: 600`, `avgOutputTokens: 60`, `repeatedPrefixShare: 0.3`) and list those fields in `inferredFields`.
> 3. If a job is described as "nightly" or "batch", set `batchableShare` to `1.0` and list it in `inferredFields` if not explicitly numeric.
> 4. Never calculate costs yourself.

## Output Schema (Zod)
Validated strictly in `src/types/workload.ts` (`IntakeResponseSchema`):
- `lines`: array (1–10 items) of `label`, `provider` (enum), `modelId`, `requestsPerMonth` (int ≥ 1), `avgInputTokens` (int ≥ 1), `avgOutputTokens` (int ≥ 1), `taskType` (enum), `qualityRequirement` (enum), `repeatedPrefixShare` (`0..1`), `batchableShare` (`0..1`), and `inferredFields` (array of enum field names).
- `assumptionsSummary`: string (max 400 chars).

## Why It Was Written This Way
1. **Explicit `modelId` allowlist in prompt + deterministic sanitizer:** Without the allowlist, LLMs frequently emit legacy aliases like `"gpt-4"`, `"gpt-4o"`, or `"claude-3.5-sonnet"` which do not exist in the December 2026 pricing catalog. `validateAndSanitizeIntake()` also catches any stray hallucinated ID and falls back to that provider's mid-tier model while flagging `modelId` as inferred.
2. **Explicit `inferredFields` tracking:** Users must see which numbers were guessed (e.g., token counts from *"long system prompt"*) before any calculation runs.
3. **No math in the prompt:** Instructing the LLM to only emit workload parameters keeps math 100% reproducible.

## What Didn't Work & Fixes
- **Issue 1: Markdown fences around JSON.** Even with JSON instructions, models occasionally wrap responses in ```` ```json ... ``` ````. Fix: enabled `responseMimeType: "application/json"` AND added `stripMarkdownFences()` before `JSON.parse`.
- **Issue 2: "GPT-4-class" ambiguity.** Descriptions like *"GPT-4-class models"* don't match an exact model ID. Fix: added Rule 1 mapping legacy family descriptions to the provider's flagship equivalent and flagging `modelId` as inferred so the user can adjust it in the review step.