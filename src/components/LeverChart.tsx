"use client";

import React from "react";

interface LeverChartProps {
  levers: {
    downgrade: number;
    routing: number;
    caching: number;
    batch: number;
    committedCapacity: number;
  };
}

function fmtUsd(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n < 10 ? 2 : 0,
  }).format(n);
}

export function LeverChart({ levers }: LeverChartProps) {
  const rows = [
    {
      key: "downgrade",
      label: "1. Model Downgrade",
      value: levers.downgrade,
      color: "bg-emerald-600",
      desc: "Cheapest model meeting your task quality bar",
    },
    {
      key: "routing",
      label: "2. Complexity Routing",
      value: levers.routing,
      color: "bg-teal-600",
      desc: "Sending routine requests to an economy model",
    },
    {
      key: "caching",
      label: "3. Prompt Caching",
      value: levers.caching,
      color: "bg-sky-600",
      desc: "Real cache read discounts on repeated prefixes",
    },
    {
      key: "batch",
      label: "4. Batch Pricing",
      value: levers.batch,
      color: "bg-indigo-600",
      desc: "24h async discount on remaining eligible spend",
    },
    {
      key: "committed",
      label: "5. Meterline Committed (20% off)",
      value: levers.committedCapacity,
      color: "bg-amber-600",
      desc: "Flat 20% committed-capacity discount on optimized list spend",
    },
  ];

  const maxVal = Math.max(...rows.map((r) => r.value), 1);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-bold text-slate-900">
        Monthly Savings by Optimization Lever (Sequential, No Double-Counting)
      </h3>
      <p className="mt-1 text-xs text-slate-600">
        Each lever acts strictly on the residual spend left after the previous lever.
      </p>

      <div className="mt-4 space-y-4">
        {rows.map((row) => {
          const pct = Math.min(100, Math.round((row.value / maxVal) * 100));
          return (
            <div key={row.key}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                <div>
                  <span className="font-semibold text-slate-900">{row.label}</span>
                  <span className="ml-2 hidden text-xs text-slate-500 sm:inline">
                    — {row.desc}
                  </span>
                </div>
                <span className="font-bold text-slate-900">{fmtUsd(row.value)}/mo</span>
              </div>
              <div
                className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-label={row.label}
                aria-valuenow={Math.round(row.value)}
                aria-valuemin={0}
                aria-valuemax={Math.round(maxVal)}
              >
                <div
                  className={`h-full rounded-full ${row.color} transition-all duration-300`}
                  style={{ width: `${row.value > 0 ? Math.max(pct, 2) : 0}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}