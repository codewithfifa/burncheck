"use client";

import React, { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { optimizeWorkload } from "@/lib/cost-engine";
import { WorkloadLine } from "@/types/workload";
import { DEFAULT_PRESET, WorkloadForm } from "@/components/WorkloadForm";
import { ResultsView } from "@/components/ResultsView";

const STORAGE_KEY = "burncheck_workload_v1";
const STORAGE_EVENT = "burncheck-workload-updated";

function subscribeToStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function getStorageSnapshot(): string | null {
  return window.localStorage.getItem(STORAGE_KEY);
}

function getServerSnapshot(): string | null {
  return null;
}

function saveWorkloadLines(lines: WorkloadLine[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event(STORAGE_EVENT));
}

function parseLines(raw: string | null): WorkloadLine[] {
  if (!raw) return DEFAULT_PRESET;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as WorkloadLine[];
    }
  } catch {
    // ignore corrupted localStorage
  }
  return DEFAULT_PRESET;
}

export default function HomePage() {
  const rawStored = useSyncExternalStore(
    subscribeToStorage,
    getStorageSnapshot,
    getServerSnapshot
  );
  const lines = useMemo(() => parseLines(rawStored), [rawStored]);

  const [showResults, setShowResults] = useState(true);
  const [leadNotice, setLeadNotice] = useState<string | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const summary = useMemo(() => optimizeWorkload(lines), [lines]);

  const handleCalculate = () => {
    setShowResults(true);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-sm font-extrabold text-white">
              B
            </span>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900">
                BurnCheck
              </span>
              <span className="ml-1.5 text-xs font-medium text-slate-500">
                by Meterline
              </span>
            </div>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
            No login required · Verified Dec 2026 rates
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-6">
        {/* Hero */}
        <section className="space-y-4 text-center sm:text-left">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Stop paying frontier prices for routine LLM calls.
          </h1>
          <p className="max-w-2xl text-base text-slate-600 sm:text-lg">
            Audit your OpenAI, Claude, Gemini, Mistral, DeepSeek, and open-weight workloads in
            30 seconds—with real caching, batching, and routing math.
          </p>
        </section>

        {/* Day 3 AI Intake slot notice (manual form works standalone) */}
        <section className="rounded-xl border border-dashed border-slate-300 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Describe your workload in plain English (AI Intake — connecting on Day 3)
            </h2>
            <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
              Manual form works 100% with AI off
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Example: &ldquo;We run a support bot on GPT-6.3 Astra, 40k chats/mo, long system
            prompt, plus a nightly job tagging 200k tickets.&rdquo;
          </p>
        </section>

        {/* Workload Input */}
        <WorkloadForm
          lines={lines}
          onChange={saveWorkloadLines}
          onCalculate={handleCalculate}
        />

        {/* Results */}
        {showResults && (
          <div ref={resultsRef} className="space-y-6 pt-2">
            <ResultsView
              summary={summary}
              onFocusSaveLead={(intent) => {
                setLeadNotice(
                  intent === "price_alert"
                    ? "Price-drop alert signup & email delivery will connect in Day 4."
                    : "Lead capture, Resend email, and shareable /r/[id] report URL will connect in Day 4."
                );
              }}
            />

            {leadNotice && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                {leadNotice}
              </div>
            )}
          </div>
        )}

        {/* FAQ */}
        <section aria-labelledby="faq-heading" className="border-t border-slate-200 pt-10">
          <h2 id="faq-heading" className="text-xl font-bold text-slate-900">
            Frequently Asked Questions
          </h2>
          <dl className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-bold text-slate-900">Is my data stored?</dt>
              <dd className="mt-1 text-sm text-slate-600">
                Your workload inputs stay in your browser&apos;s localStorage until you choose to
                save and email a report. Public shared links strip email and company names.
              </dd>
            </div>
            <div>
              <dt className="text-sm font-bold text-slate-900">How accurate is this?</dt>
              <dd className="mt-1 text-sm text-slate-600">
                All math is deterministic TypeScript using published Dec 2026 provider rate cards
                and sequential levers so savings are never double-counted.
              </dd>
            </div>
          </dl>
        </section>
      </main>
    </div>
  );
}