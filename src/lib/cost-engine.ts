import { MODEL_CATALOG, getModelById } from "@/data/models";
import {
  ModelSpec,
  QualityRequirement,
  QualityTier,
  TaskType,
  WorkloadLine,
} from "@/types/workload";

const TIER_SCORE: Record<QualityTier, number> = {
  unsuitable: 0,
  economy: 1,
  mid: 2,
  frontier: 3,
};

const REQUIRED_SCORE: Record<QualityRequirement, number> = {
  cheapest_that_works: 1,
  good_enough: 2,
  must_stay_frontier: 3,
};

export function getRoutingEasyShare(
  taskType: TaskType,
  qualityRequirement: QualityRequirement
): { share: number; rationale: string } {
  if (qualityRequirement === "cheapest_that_works") {
    return {
      share: 0,
      rationale: "100% of traffic already targets the cheapest suitable model.",
    };
  }
  if (qualityRequirement === "must_stay_frontier") {
    return {
      share: 0.3,
      rationale:
        "Conservative 30% split for boilerplate/triage turns while keeping 70% on frontier.",
    };
  }
  if (taskType === "code_generation" || taskType === "agentic") {
    return {
      share: 0.4,
      rationale:
        "40% simple edits/sub-steps routed to an economy model; 60% complex reasoning stays on target.",
    };
  }
  return {
    share: 0.6,
    rationale:
      "60% routine queries routed to an economy model; 40% nuanced queries stay on target.",
  };
}

export function computeRawMonthlyCost(
  line: Pick<WorkloadLine, "requestsPerMonth" | "avgInputTokens" | "avgOutputTokens">,
  model: ModelSpec
): number {
  const inM = (line.requestsPerMonth * line.avgInputTokens) / 1_000_000;
  const outM = (line.requestsPerMonth * line.avgOutputTokens) / 1_000_000;
  return inM * model.inputPer1M + outM * model.outputPer1M;
}

function isModelEligible(
  model: ModelSpec,
  taskType: TaskType,
  requirement: QualityRequirement
): boolean {
  return TIER_SCORE[model.taskTiers[taskType]] >= REQUIRED_SCORE[requirement];
}

function computeSegmentCachingAndBatch(
  line: WorkloadLine,
  model: ModelSpec,
  segmentShare: number
): {
  baseCost: number;
  cachingSavings: number;
  batchSavings: number;
  finalCost: number;
} {
  const baseCost = segmentShare * computeRawMonthlyCost(line, model);
  if (segmentShare <= 0) {
    return { baseCost: 0, cachingSavings: 0, batchSavings: 0, finalCost: 0 };
  }

  let cachingSavings = 0;
  if (
    model.cachedReadPer1M !== null &&
    line.repeatedPrefixShare > 0 &&
    line.avgInputTokens * line.repeatedPrefixShare >= 1024
  ) {
    const prefixTokensM =
      (segmentShare *
        line.requestsPerMonth *
        line.avgInputTokens *
        line.repeatedPrefixShare) /
      1_000_000;

    const writeOverheadPer1M =
      (model.cacheWriteMultiplier - 1) * model.inputPer1M * (1 / 50);
    const netSavingsPer1M =
      model.inputPer1M - model.cachedReadPer1M - writeOverheadPer1M;

    if (netSavingsPer1M > 0) {
      cachingSavings = prefixTokensM * netSavingsPer1M;
    }
  }

  const afterCaching = Math.max(0, baseCost - cachingSavings);

  const batchSavings =
    model.batchDiscount > 0 && line.batchableShare > 0
      ? afterCaching * line.batchableShare * model.batchDiscount
      : 0;

  const finalCost = Math.max(0, afterCaching - batchSavings);
  return { baseCost, cachingSavings, batchSavings, finalCost };
}

export interface LineOptimizationResult {
  lineId: string;
  label: string;
  currentModel: ModelSpec;
  recommendedModel: ModelSpec;
  routingModel: ModelSpec | null;
  routingShare: number;
  routingRationale: string;
  currentMonthlyCost: number;
  downgradeSavings: number;
  routingSavings: number;
  cachingSavings: number;
  batchSavings: number;
  optimizedListMonthlyCost: number;
  committedCapacitySavings: number;
  withMeterlineMonthlyCost: number;
  oneSentenceReason: string;
  topThreeOptions: Array<{
    model: ModelSpec;
    monthlyCostUncached: number;
    qualityTier: QualityTier;
    tradeOff: string;
  }>;
}

export interface WorkloadOptimizationSummary {
  lines: LineOptimizationResult[];
  currentMonthlySpend: number;
  optimizedListMonthlySpend: number;
  withMeterlineMonthlySpend: number;
  totalListMonthlySavings: number;
  totalAnnualListSavings: number;
  totalWithMeterlineAnnualSavings: number;
  leverTotals: {
    downgrade: number;
    routing: number;
    caching: number;
    batch: number;
    committedCapacity: number;
  };
}

export function optimizeWorkloadLine(line: WorkloadLine): LineOptimizationResult {
  const currentModel = getModelById(line.modelId);
  if (!currentModel) {
    throw new Error(`Unknown modelId: ${line.modelId}`);
  }

  const currentMonthlyCost = computeRawMonthlyCost(line, currentModel);

  const eligible = MODEL_CATALOG.filter((m) =>
    isModelEligible(m, line.taskType, line.qualityRequirement)
  )
    .map((m) => ({ model: m, cost: computeRawMonthlyCost(line, m) }))
    .sort((a, b) => a.cost - b.cost);

  const cheapestEligible = eligible[0];
  const recommendedModel =
    cheapestEligible && cheapestEligible.cost < currentMonthlyCost
      ? cheapestEligible.model
      : currentModel;

  const costAfterDowngrade = computeRawMonthlyCost(line, recommendedModel);
  const downgradeSavings = Math.max(0, currentMonthlyCost - costAfterDowngrade);

  const suitableEconomy = MODEL_CATALOG.filter(
    (m) => TIER_SCORE[m.taskTiers[line.taskType]] >= 1
  )
    .map((m) => ({ model: m, cost: computeRawMonthlyCost(line, m) }))
    .sort((a, b) => a.cost - b.cost)[0];

  const { share: candidateShare, rationale: routingRationale } =
    getRoutingEasyShare(line.taskType, line.qualityRequirement);

  let routingModel: ModelSpec | null = null;
  let routingShare = 0;
  let routingSavings = 0;

  if (
    candidateShare > 0 &&
    suitableEconomy &&
    suitableEconomy.model.id !== recommendedModel.id &&
    suitableEconomy.cost < costAfterDowngrade
  ) {
    routingModel = suitableEconomy.model;
    routingShare = candidateShare;
    routingSavings = routingShare * (costAfterDowngrade - suitableEconomy.cost);
  }

  const hardSegment = computeSegmentCachingAndBatch(
    line,
    recommendedModel,
    1 - routingShare
  );
  const easySegment = routingModel
    ? computeSegmentCachingAndBatch(line, routingModel, routingShare)
    : { baseCost: 0, cachingSavings: 0, batchSavings: 0, finalCost: 0 };

  const cachingSavings = hardSegment.cachingSavings + easySegment.cachingSavings;
  const batchSavings = hardSegment.batchSavings + easySegment.batchSavings;
  const optimizedListMonthlyCost = hardSegment.finalCost + easySegment.finalCost;

  const committedCapacitySavings = optimizedListMonthlyCost * 0.2;
  const withMeterlineMonthlyCost = optimizedListMonthlyCost * 0.8;

  const topThreeOptions = eligible.slice(0, 3).map(({ model, cost }) => ({
    model,
    monthlyCostUncached: cost,
    qualityTier: model.taskTiers[line.taskType],
    tradeOff:
      model.id === currentModel.id
        ? "Your current baseline model."
        : `${model.benchmarkNote}. Saves ${Math.max(
            0,
            ((currentMonthlyCost - cost) / Math.max(currentMonthlyCost, 0.0001)) * 100
          ).toFixed(0)}% vs baseline.`,
  }));

  const oneSentenceReason =
    recommendedModel.id !== currentModel.id
      ? `Switching from ${currentModel.name} to ${recommendedModel.name} satisfies your ${line.qualityRequirement.replaceAll("_", " ")} bar for ${line.taskType.replaceAll("_", " ")} at lower per-token rates.`
      : `Keeping ${currentModel.name} protects quality; savings come from ${
          cachingSavings + batchSavings + routingSavings > 0
            ? "routing, caching, and batching"
            : "committed capacity only"
        }.`;

  return {
    lineId: line.id,
    label: line.label,
    currentModel,
    recommendedModel,
    routingModel,
    routingShare,
    routingRationale,
    currentMonthlyCost,
    downgradeSavings,
    routingSavings,
    cachingSavings,
    batchSavings,
    optimizedListMonthlyCost,
    committedCapacitySavings,
    withMeterlineMonthlyCost,
    oneSentenceReason,
    topThreeOptions,
  };
}

export function optimizeWorkload(
  lines: WorkloadLine[]
): WorkloadOptimizationSummary {
  const results = lines.map(optimizeWorkloadLine);
  const sum = (fn: (r: LineOptimizationResult) => number) =>
    results.reduce((acc, r) => acc + fn(r), 0);

  const currentMonthlySpend = sum((r) => r.currentMonthlyCost);
  const optimizedListMonthlySpend = sum((r) => r.optimizedListMonthlyCost);
  const withMeterlineMonthlySpend = sum((r) => r.withMeterlineMonthlyCost);
  const totalListMonthlySavings = Math.max(
    0,
    currentMonthlySpend - optimizedListMonthlySpend
  );

  return {
    lines: results,
    currentMonthlySpend,
    optimizedListMonthlySpend,
    withMeterlineMonthlySpend,
    totalListMonthlySavings,
    totalAnnualListSavings: totalListMonthlySavings * 12,
    totalWithMeterlineAnnualSavings:
      Math.max(0, currentMonthlySpend - withMeterlineMonthlySpend) * 12,
    leverTotals: {
      downgrade: sum((r) => r.downgradeSavings),
      routing: sum((r) => r.routingSavings),
      caching: sum((r) => r.cachingSavings),
      batch: sum((r) => r.batchSavings),
      committedCapacity: sum((r) => r.committedCapacitySavings),
    },
  };
}