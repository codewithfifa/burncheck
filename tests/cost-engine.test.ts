import { describe, expect, it } from "vitest";
import { optimizeWorkload, optimizeWorkloadLine } from "@/lib/cost-engine";
import { IntakeResponseSchema, WorkloadLine } from "@/types/workload";

const baseLine: WorkloadLine = {
  id: "support-bot",
  label: "Support Chat Bot",
  provider: "openai",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 100_000,
  avgInputTokens: 4_000,
  avgOutputTokens: 500,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixShare: 0.75,
  batchableShare: 0.5,
};

describe("Deterministic Cost Engine", () => {
  it("calculates exact baseline monthly cost from published token prices", () => {
    const res = optimizeWorkloadLine(baseLine);
    expect(res.currentMonthlyCost).toBeCloseTo(5200, 4);
  });

  it("never double-counts levers: baseline minus all sequential levers equals optimized cost", () => {
    const res = optimizeWorkloadLine(baseLine);
    const reconstructedOptimized =
      res.currentMonthlyCost -
      res.downgradeSavings -
      res.routingSavings -
      res.cachingSavings -
      res.batchSavings;

    expect(reconstructedOptimized).toBeCloseTo(res.optimizedListMonthlyCost, 6);
    expect(res.withMeterlineMonthlyCost).toBeCloseTo(
      res.optimizedListMonthlyCost * 0.8,
      6
    );
  });

  it("applies caching on the recommended model, NOT the replaced expensive model", () => {
    const res = optimizeWorkloadLine({
      ...baseLine,
      qualityRequirement: "cheapest_that_works",
      batchableShare: 0,
    });
    const postDowngradeCost = res.currentMonthlyCost - res.downgradeSavings;
    expect(res.cachingSavings).toBeLessThan(postDowngradeCost);
    expect(res.optimizedListMonthlyCost).toBeGreaterThan(0);
  });

  it("does not apply caching when repeated prefix is below 1024-token threshold", () => {
    const res = optimizeWorkloadLine({
      ...baseLine,
      avgInputTokens: 500,
      repeatedPrefixShare: 0.5,
    });
    expect(res.cachingSavings).toBe(0);
  });

  it("produces zero savings when already on optimal setup", () => {
    const res = optimizeWorkloadLine({
      id: "already-lean",
      label: "Tagging",
      provider: "together",
      modelId: "llama-3.2-3b-together",
      requestsPerMonth: 10_000,
      avgInputTokens: 200,
      avgOutputTokens: 20,
      taskType: "classification",
      qualityRequirement: "cheapest_that_works",
      repeatedPrefixShare: 0,
      batchableShare: 0,
    });
    expect(res.downgradeSavings).toBe(0);
    expect(res.routingSavings).toBe(0);
    expect(res.cachingSavings).toBe(0);
    expect(res.batchSavings).toBe(0);
    expect(res.optimizedListMonthlyCost).toBeCloseTo(res.currentMonthlyCost, 6);
  });

  it("aggregates multi-line workloads accurately", () => {
    const summary = optimizeWorkload([
      baseLine,
      { ...baseLine, id: "line-2", requestsPerMonth: 50_000 },
    ]);
    expect(summary.lines).toHaveLength(2);
    expect(summary.totalAnnualListSavings).toBeCloseTo(
      summary.totalListMonthlySavings * 12,
      4
    );
  });
});

describe("Plain-English Intake Schema Validation", () => {
  it("accepts valid structured LLM extraction with inferredFields", () => {
    const parsed = IntakeResponseSchema.safeParse({
      lines: [
        {
          label: "Support bot",
          provider: "openai",
          modelId: "gpt-6.2-sol",
          requestsPerMonth: 40_000,
          avgInputTokens: 2_500,
          avgOutputTokens: 400,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.6,
          batchableShare: 0,
          inferredFields: ["avgInputTokens", "avgOutputTokens", "repeatedPrefixShare"],
        },
      ],
      assumptionsSummary: "Estimated 2.5k input tokens due to long system prompt.",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects invalid or out-of-bounds LLM output so fallback triggers cleanly", () => {
    const bad = IntakeResponseSchema.safeParse({
      lines: [
        {
          label: "Broken",
          provider: "unknown-provider",
          requestsPerMonth: -500,
        },
      ],
    });
    expect(bad.success).toBe(false);
  });
});