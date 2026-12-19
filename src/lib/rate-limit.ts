interface RateBucket {
  count: number;
  resetAt: number;
}

const ipBuckets = new Map<string, RateBucket>();

interface DailySpendState {
  date: string; // YYYY-MM-DD UTC
  spentUsd: number;
  calls: number;
}

let dailySpend: DailySpendState = {
  date: new Date().toISOString().slice(0, 10),
  spentUsd: 0,
  calls: 0,
};

export function checkIpRateLimit(
  key: string,
  limit = 10,
  windowMs = 15 * 60 * 1000
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const existing = ipBuckets.get(key);

  if (!existing || now > existing.resetAt) {
    ipBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function rolloverIfNewDay() {
  const today = new Date().toISOString().slice(0, 10);
  if (dailySpend.date !== today) {
    dailySpend = { date: today, spentUsd: 0, calls: 0 };
  }
}

export function getHardDailyCapUsd(): number {
  const configured = Number(process.env.DAILY_LLM_BUDGET_USD ?? "1.5");
  // Hard safety ceiling: never allow more than $5/day even via misconfiguration
  return Math.min(5.0, Math.max(0.1, Number.isFinite(configured) ? configured : 1.5));
}

export function canSpendDailyBudget(estimatedCallCostUsd = 0.002): boolean {
  rolloverIfNewDay();
  return dailySpend.spentUsd + estimatedCallCostUsd <= getHardDailyCapUsd();
}

export function recordDailySpend(costUsd: number) {
  rolloverIfNewDay();
  dailySpend.spentUsd += Math.max(0, costUsd);
  dailySpend.calls += 1;
}

export function getDailySpendSnapshot() {
  rolloverIfNewDay();
  return {
    ...dailySpend,
    capUsd: getHardDailyCapUsd(),
  };
}