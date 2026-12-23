import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResultsView } from "@/components/ResultsView";
import { WorkloadOptimizationSummary } from "@/lib/cost-engine";
import { getSupabaseServer } from "@/lib/supabase-server";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface PublicReportRow {
  id: string;
  summary: WorkloadOptimizationSummary;
  current_monthly_spend: number;
  optimized_monthly_spend: number;
  monthly_savings: number;
  annual_savings: number;
  created_at: string;
}

async function fetchPublicReport(id: string): Promise<PublicReportRow | null> {
  if (!UUID_RE.test(id)) return null;
  try {
    const supabase = getSupabaseServer();
    const { data, error } = await supabase
      .from("reports")
      .select(
        "id, summary, current_monthly_spend, optimized_monthly_spend, monthly_savings, annual_savings, created_at"
      )
      .eq("id", id)
      .single();

    if (error || !data) return null;
    return data as PublicReportRow;
  } catch {
    return null;
  }
}

function fmtUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await fetchPublicReport(id);
  if (!report) {
    return { title: "Report Not Found — BurnCheck" };
  }

  const monthly = fmtUsd(Number(report.monthly_savings));
  const annual = fmtUsd(Number(report.annual_savings));
  const title = `Save ${monthly}/mo (${annual}/yr) — BurnCheck LLM Cost Audit`;
  const description = `Current spend ${fmtUsd(
    Number(report.current_monthly_spend)
  )}/mo → Optimized ${fmtUsd(
    Number(report.optimized_monthly_spend)
  )}/mo across model downgrade, routing, caching, and batch pricing.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

async function ReportContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await fetchPublicReport(id);

  if (!report) {
    notFound();
  }

  return (
    <>
      <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        Shared public audit report · Generated{" "}
        {new Date(report.created_at).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}{" "}
        · Email &amp; company details stripped for privacy.
      </div>

      <ResultsView summary={report.summary} />
    </>
  );
}

export default function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-sm font-extrabold text-white">
              B
            </span>
            <span className="text-base font-bold tracking-tight text-slate-900">
              BurnCheck{" "}
              <span className="text-xs font-medium text-slate-500">by Meterline</span>
            </span>
          </Link>
          <Link
            href="/"
            className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Audit Your Own Stack →
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6">
        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
              Loading public cost audit report...
            </div>
          }
        >
          <ReportContent params={params} />
        </Suspense>
      </main>
    </div>
  );
}