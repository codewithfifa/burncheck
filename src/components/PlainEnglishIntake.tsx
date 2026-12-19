"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Wand2 } from "lucide-react";
import { MAX_INTAKE_CHARS } from "@/lib/intake-sanitizer";
import { WorkloadLine } from "@/types/workload";

const EXAMPLE_PROMPT =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

interface PlainEnglishIntakeProps {
  onExtracted: (
    lines: WorkloadLine[],
    inferredMap: Record<string, string[]>,
    summary: string
  ) => void;
}

export function PlainEnglishIntake({ onExtracted }: PlainEnglishIntakeProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleParse = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmed = text.trim();
    if (trimmed.length < 10) {
      setErrorMsg("Please enter at least 10 characters, or edit the manual form below.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/parse-workload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: trimmed }),
      });

      const data = (await res.json()) as {
        fallback?: boolean;
        error?: string;
        lines?: WorkloadLine[];
        inferredMap?: Record<string, string[]>;
        assumptionsSummary?: string;
      };

      if (!res.ok || data.fallback || !data.lines) {
        setErrorMsg(
          data.error ??
            "Could not parse automatically. Please edit the manual workload form below."
        );
        return;
      }

      onExtracted(
        data.lines,
        data.inferredMap ?? {},
        data.assumptionsSummary ?? "Fields extracted. Review any amber Inferred badges below."
      );
      setSuccessMsg(
        data.assumptionsSummary ||
          "Extracted! Review and edit any amber Inferred fields below before clicking Calculate."
      );
    } catch {
      setErrorMsg(
        "Network error reaching AI intake. No worries—the manual form below works 100% offline."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      aria-labelledby="ai-intake-heading"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="ai-intake-heading" className="text-base font-bold text-slate-900">
            Describe Your Workload in Plain English (Optional AI Intake)
          </h2>
          <p className="text-xs text-slate-600">
            Don’t know exact token counts? Describe your stack—we’ll fill the form for you to
            review before calculating.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setText(EXAMPLE_PROMPT);
            setErrorMsg(null);
            setSuccessMsg(null);
          }}
          className="rounded-md border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          Fill Example Description
        </button>
      </div>

      <form onSubmit={handleParse} className="mt-3 space-y-3">
        <div>
          <label htmlFor="plain-english-input" className="sr-only">
            Plain-English workload description
          </label>
          <textarea
            id="plain-english-input"
            rows={3}
            maxLength={MAX_INTAKE_CHARS}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={EXAMPLE_PROMPT}
            className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
          />
          <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
            <span>Only this step uses an LLM. All pricing math is deterministic code.</span>
            <span>
              {text.length} / {MAX_INTAKE_CHARS}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Extracting Fields...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" />
                Fill Form with AI
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <div>
              <p className="font-semibold">
                Extracted! Review and edit fields below (amber badges = inferred values):
              </p>
              <p className="mt-0.5">{successMsg}</p>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}