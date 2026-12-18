import { z } from "zod";

export const ProviderIdSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "together",
]);

export const TaskTypeSchema = z.enum([
  "chat",
  "classification",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
]);

export const QualityRequirementSchema = z.enum([
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
]);

export const WorkloadLineSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(120),
  provider: ProviderIdSchema,
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  avgInputTokens: z.number().int().min(1).max(1_000_000),
  avgOutputTokens: z.number().int().min(1).max(200_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export type ProviderId = z.infer<typeof ProviderIdSchema>;
export type TaskType = z.infer<typeof TaskTypeSchema>;
export type QualityRequirement = z.infer<typeof QualityRequirementSchema>;
export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;

export const QualityTierSchema = z.enum(["frontier", "mid", "economy", "unsuitable"]);
export type QualityTier = z.infer<typeof QualityTierSchema>;

export interface ModelSpec {
  id: string;
  name: string;
  provider: ProviderId;
  tierLabel: "flagship" | "mid" | "smallest";
  inputPer1M: number;
  outputPer1M: number;
  cachedReadPer1M: number | null;
  cacheWriteMultiplier: number;
  batchDiscount: number;
  contextWindow: number;
  taskTiers: Record<TaskType, QualityTier>;
  benchmarkNote: string;
}

export const IntakeLineSchema = WorkloadLineSchema.omit({ id: true }).extend({
  inferredFields: z.array(
    z.enum([
      "provider",
      "modelId",
      "requestsPerMonth",
      "avgInputTokens",
      "avgOutputTokens",
      "taskType",
      "qualityRequirement",
      "repeatedPrefixShare",
      "batchableShare",
    ])
  ),
});

export const IntakeResponseSchema = z.object({
  lines: z.array(IntakeLineSchema).min(1).max(10),
  assumptionsSummary: z.string().max(400),
});

export type IntakeResponse = z.infer<typeof IntakeResponseSchema>;