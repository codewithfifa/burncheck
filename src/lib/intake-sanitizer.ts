import { MODEL_CATALOG, getModelById } from "@/data/models";
import { IntakeResponse, IntakeResponseSchema, WorkloadLine } from "@/types/workload";

export const MAX_INTAKE_CHARS = 1000;

export const INTAKE_SYSTEM_PROMPT = `You convert plain-English descriptions of LLM application workloads into structured JSON for a deterministic cost calculator.

Return ONLY valid JSON matching this exact schema:
{
  "lines": [
    {
      "label": "short descriptive name",
      "provider": "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "together",
      "modelId": "<exact id from allowed list>",
      "requestsPerMonth": integer >= 1,
      "avgInputTokens": integer >= 1,
      "avgOutputTokens": integer >= 1,
      "taskType": "chat" | "classification" | "summarisation" | "code_generation" | "rag_qa" | "agentic",
      "qualityRequirement": "must_stay_frontier" | "good_enough" | "cheapest_that_works",
      "repeatedPrefixShare": number between 0 and 1,
      "batchableShare": number between 0 and 1,
      "inferredFields": array of field names that you had to estimate because the user did not state them explicitly
    }
  ],
  "assumptionsSummary": "1-2 sentence summary of your token/frequency assumptions"
}

Allowed modelId values by provider:
- openai: "gpt-6.3-astra" (flagship/GPT-4-class), "gpt-6.2-sol" (mid), "gpt-6-luna" (smallest)
- anthropic: "claude-fable-5.2" (flagship), "claude-sonnet-5.5" (mid), "claude-haiku-5.5" (smallest)
- google: "gemini-4-carbon" (flagship), "gemini-4-hydrogen" (mid), "gemini-2.5-flash-lite" (smallest)
- mistral: "mistral-large-4" (flagship), "mistral-small-4" (mid), "ministral-3-3b" (smallest)
- deepseek: "deepseek-pro" (flagship), "deepseek-flash" (mid), "deepseek-flash-offpeak" (smallest/async)
- together: "llama-3.1-405b-together" (flagship), "gpt-oss-120b-together" (mid), "llama-3.2-3b-together" (smallest)

Rules:
1. If user says "GPT-4-class" or "flagship OpenAI", map to "gpt-6.3-astra" and include "modelId" in inferredFields.
2. If token lengths are omitted: estimate realistic defaults (e.g., chat with "long system prompt" -> avgInputTokens: 2500, avgOutputTokens: 400, repeatedPrefixShare: 0.65; short ticket tagging -> avgInputTokens: 600, avgOutputTokens: 60, repeatedPrefixShare: 0.3) and list those fields in inferredFields.
3. If a job is described as "nightly" or "batch", set batchableShare to 1.0 and list it in inferredFields if not explicitly numeric.
4. Never calculate costs yourself.`;

export interface SanitizedIntakeResult {
  lines: WorkloadLine[];
  inferredMap: Record<string, string[]>;
  assumptionsSummary: string;
}

export function validateAndSanitizeIntake(raw: unknown):
  | { ok: true; data: SanitizedIntakeResult }
  | { ok: false; error: string } {
  const parsed = IntakeResponseSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: "LLM response did not match the required workload schema.",
    };
  }

  const data: IntakeResponse = parsed.data;
  const inferredMap: Record<string, string[]> = {};

  const lines: WorkloadLine[] = data.lines.map((item, idx) => {
    const id = `intake-${Date.now()}-${idx + 1}`;
    const inferredSet = new Set<string>(item.inferredFields);

    let model = getModelById(item.modelId);
    let provider = item.provider;

    // Guard against hallucinated model IDs or mismatched provider/model pairs
    if (!model || model.provider !== provider) {
      const fallback =
        MODEL_CATALOG.find((m) => m.provider === provider && m.tierLabel === "mid") ??
        MODEL_CATALOG.find((m) => m.provider === provider) ??
        MODEL_CATALOG[0];
      model = fallback;
      provider = fallback.provider;
      inferredSet.add("modelId");
    }

    inferredMap[id] = Array.from(inferredSet);

    return {
      id,
      label: item.label,
      provider,
      modelId: model.id,
      requestsPerMonth: item.requestsPerMonth,
      avgInputTokens: item.avgInputTokens,
      avgOutputTokens: item.avgOutputTokens,
      taskType: item.taskType,
      qualityRequirement: item.qualityRequirement,
      repeatedPrefixShare: item.repeatedPrefixShare,
      batchableShare: item.batchableShare,
    };
  });

  return {
    ok: true,
    data: {
      lines,
      inferredMap,
      assumptionsSummary: data.assumptionsSummary,
    },
  };
}