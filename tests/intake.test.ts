import { describe, expect, it } from "vitest";
import { validateAndSanitizeIntake } from "@/lib/intake-sanitizer";
import { checkIpRateLimit, getHardDailyCapUsd } from "@/lib/rate-limit";

describe("LLM Intake Sanitizer & Abuse Guards", () => {
  it("maps valid structured JSON and preserves inferredFields", () => {
    const res = validateAndSanitizeIntake({
      lines: [
        {
          label: "Support Bot",
          provider: "openai",
          modelId: "gpt-6.3-astra",
          requestsPerMonth: 40_000,
          avgInputTokens: 2_500,
          avgOutputTokens: 400,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.65,
          batchableShare: 0,
          inferredFields: ["avgInputTokens", "avgOutputTokens", "repeatedPrefixShare"],
        },
      ],
      assumptionsSummary: "Estimated tokens for a long system prompt.",
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.lines[0].modelId).toBe("gpt-6.3-astra");
      const id = res.data.lines[0].id;
      expect(res.data.inferredMap[id]).toContain("avgInputTokens");
    }
  });

  it("falls back safely when LLM hallucinates a non-existent modelId", () => {
    const res = validateAndSanitizeIntake({
      lines: [
        {
          label: "Legacy Prompt",
          provider: "openai",
          modelId: "gpt-4o-hallucinated",
          requestsPerMonth: 10_000,
          avgInputTokens: 800,
          avgOutputTokens: 200,
          taskType: "classification",
          qualityRequirement: "cheapest_that_works",
          repeatedPrefixShare: 0.2,
          batchableShare: 0.5,
          inferredFields: [],
        },
      ],
      assumptionsSummary: "User mentioned older OpenAI model.",
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      // Should recover to valid OpenAI mid-tier model and mark modelId as inferred
      expect(res.data.lines[0].modelId).toBe("gpt-6.2-sol");
      const id = res.data.lines[0].id;
      expect(res.data.inferredMap[id]).toContain("modelId");
    }
  });

  it("rejects malformed LLM output that fails Zod bounds", () => {
    const res = validateAndSanitizeIntake({
      lines: [
        {
          label: "",
          provider: "openai",
          modelId: "gpt-6.3-astra",
          requestsPerMonth: 0,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 2.5, // invalid > 1
          batchableShare: 0,
          inferredFields: [],
        },
      ],
      assumptionsSummary: "Bad payload",
    });

    expect(res.ok).toBe(false);
  });

  it("enforces IP rate limit and never exceeds $5/day hard spend cap", () => {
    expect(getHardDailyCapUsd()).toBeLessThanOrEqual(5);
    const key = `test-ip-${Date.now()}`;
    expect(checkIpRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkIpRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkIpRateLimit(key, 2, 60_000).allowed).toBe(false);
  });
});