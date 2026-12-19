"use client";

import React from "react";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  ShieldCheck,
  TrendingDown,
} from "lucide-react";
import { WorkloadOptimizationSummary } from "@/lib/cost-engine";
import { LeverChart } from "./LeverChart";

interface ResultsViewProps {
  summary: WorkloadOptimizationSummary;
  onFocusSaveLead?: (intent: "meterline_call" | "price_alert" | "save_report") => void;
}

function fmtUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n < 10 && n > 0 ? 2 : 0,
  }).format(n);
}

export function ResultsView({ summary, onFocusSaveLead }: ResultsViewProps) {
  const monthlySavings = summary.totalListMonthlySavings;
  const isHighSavings = monthlySavings >= 1000;
  const isAlreadyEfficient = monthlySavings < 50;

  return (
    <section
      id="results-section"
      aria-labelledby="results-heading"
      className="space-y-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <TrendingDown className="h-3.5 w-3.5" />
            Deterministic Cost Audit
          </span>
          <h2
            id="results-heading"
            className="mt-2 text-2xl font-bold tracking-tight text-slate-900"
          >
            Your LLM Cost Breakdown
          </h2>
        </div>
        <p className="text-xs text-slate-600">
          Rates verified Dec 18, 2026 against official provider pricing pages.
        </p>
      </div>

      {/* Headline Numbers */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Current Monthly Spend
          </p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {fmtUsd(summary.currentMonthlySpend)}
            <span className="text-base font-normal text-slate-500">/mo</span>
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Published list prices, uncached &amp; unbatched
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-emerald-800">
            Optimized Monthly Spend
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-900">
            {fmtUsd(summary.optimizedListMonthlySpend)}
            <span className="text-base font-normal text-emerald-700">/mo</span>
          </p>
          <p className="mt-1 text-xs text-emerald-800">
            {fmtUsd(summary.withMeterlineMonthlySpend)}/mo with Meterline 20% committed capacity
          </p>
        </div>

        <div className="rounded-xl border border-slate-900 bg-slate-900 p-5 text-white shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-300">
            Annual Savings Potential
          </p>
          <p className="mt-2 text-3xl font-extrabold text-emerald-400">
            {fmtUsd(summary.totalAnnualListSavings)}
            <span className="text-base font-normal text-slate-300">/yr</span>
          </p>
          <p className="mt-1 text-xs text-slate-300">
            Up to {fmtUsd(summary.totalWithMeterlineAnnualSavings)}/yr with Meterline
          </p>
        </div>
      </div>

      {/* Honest Conditional Callouts */}
      {isHighSavings && (
        <div className="rounded-xl border-2 border-emerald-600 bg-emerald-950 p-6 text-white shadow-md">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                High-Savings Workload Detected ({fmtUsd(monthlySavings)}/mo)
              </div>
              <h3 className="text-lg font-bold">
                Capture an extra {fmtUsd(summary.leverTotals.committedCapacity)}/mo with Meterline
              </h3>
              <p className="max-w-2xl text-sm text-slate-200">
                At your volume, Meterline’s routing gateway automates the model split above and
                adds a flat <strong>20% committed-capacity discount</strong> on top—bringing
                your bill down to{" "}
                <strong>{fmtUsd(summary.withMeterlineMonthlySpend)}/mo</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onFocusSaveLead?.("meterline_call")}
              className="shrink-0 rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400"
            >
              Save Report &amp; Book Meterline Call →
            </button>
          </div>
        </div>
      )}

      {isAlreadyEfficient && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-sm font-bold text-sky-950">
                <CheckCircle2 className="h-4 w-4 text-sky-700" />
                Your stack is already lean ({fmtUsd(monthlySavings)}/mo list savings)
              </div>
              <p className="text-sm text-sky-900">
                We don’t invent fake savings. Your current models and volume leave under $50/mo
                on the table at list prices. Want an alert when providers cut rates for your
                models?
              </p>
            </div>
            <button
              type="button"
              onClick={() => onFocusSaveLead?.("price_alert")}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-sky-700 bg-white px-4 py-2.5 text-sm font-semibold text-sky-900 hover:bg-sky-100"
            >
              <Bell className="h-4 w-4" />
              Tell Me When Prices Drop
            </button>
          </div>
        </div>
      )}

      {/* Lever Contribution Chart */}
      <LeverChart levers={summary.leverTotals} />

      {/* Per-Line Breakdown & Top 3 Options */}
      <div className="space-y-6">
        <h3 className="text-lg font-bold text-slate-900">
          Per-Workload Recommendations &amp; Top 3 Model Options
        </h3>

        {summary.lines.map((line) => {
          const lineListSavings =
            line.currentMonthlyCost - line.optimizedListMonthlyCost;

          return (
            <div
              key={line.lineId}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h4 className="text-base font-bold text-slate-900">{line.label}</h4>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-700">
                    <span className="font-medium">
                      {line.currentModel.name} ({fmtUsd(line.currentMonthlyCost)}/mo)
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                    <span className="font-semibold text-emerald-800">
                      {line.recommendedModel.name}
                      {line.routingModel
                        ? ` + ${Math.round(line.routingShare * 100)}% routed to ${line.routingModel.name}`
                        : ""}
                    </span>
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xs font-medium text-slate-500">Line Savings</p>
                  <p className="text-lg font-extrabold text-emerald-700">
                    {fmtUsd(lineListSavings)}/mo
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm text-slate-700">{line.oneSentenceReason}</p>
              {line.routingModel && (
                <p className="mt-1 text-xs text-slate-600">
                  <strong>Routing assumption:</strong> {line.routingRationale}
                </p>
              )}

              {/* Lever pills */}
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-800">
                  Downgrade: <strong>{fmtUsd(line.downgradeSavings)}</strong>
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-800">
                  Routing: <strong>{fmtUsd(line.routingSavings)}</strong>
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-800">
                  Caching: <strong>{fmtUsd(line.cachingSavings)}</strong>
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-slate-800">
                  Batch: <strong>{fmtUsd(line.batchSavings)}</strong>
                </span>
              </div>

              {/* Top 3 Model Options Table */}
              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600">
                      <th scope="col" className="py-2 pr-3 font-semibold">
                        Top Eligible Models
                      </th>
                      <th scope="col" className="py-2 pr-3 font-semibold">
                        Uncached Cost
                      </th>
                      <th scope="col" className="py-2 pr-3 font-semibold">
                        Quality Tier
                      </th>
                      <th scope="col" className="py-2 font-semibold">
                        Trade-off &amp; Benchmark Basis
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {line.topThreeOptions.map((opt) => (
                      <tr key={opt.model.id}>
                        <td className="py-2.5 pr-3 font-semibold text-slate-900">
                          {opt.model.name}
                        </td>
                        <td className="py-2.5 pr-3 text-slate-800">
                          {fmtUsd(opt.monthlyCostUncached)}/mo
                        </td>
                        <td className="py-2.5 pr-3">
                          <span className="rounded bg-slate-100 px-2 py-0.5 font-medium capitalize text-slate-800">
                            {opt.qualityTier}
                          </span>
                        </td>
                        <td className="py-2.5 text-slate-600">{opt.tradeOff}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}