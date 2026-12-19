"use client";

import React from "react";
import { Plus, Trash2, Sparkles, RotateCcw } from "lucide-react";
import { MODEL_CATALOG } from "@/data/models";
import {
  ProviderId,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from "@/types/workload";

const PROVIDERS: Array<{ id: ProviderId; label: string }> = [
  { id: "openai", label: "OpenAI" },
  { id: "anthropic", label: "Anthropic" },
  { id: "google", label: "Google Gemini" },
  { id: "mistral", label: "Mistral" },
  { id: "deepseek", label: "DeepSeek" },
  { id: "together", label: "Together AI (Open-Weight)" },
];

const TASK_TYPES: Array<{ id: TaskType; label: string }> = [
  { id: "chat", label: "Chat / Support" },
  { id: "classification", label: "Classification / Extraction" },
  { id: "summarisation", label: "Summarisation" },
  { id: "code_generation", label: "Code Generation" },
  { id: "rag_qa", label: "RAG / Q&A" },
  { id: "agentic", label: "Agentic / Multi-step" },
];

const QUALITY_LEVELS: Array<{ id: QualityRequirement; label: string; hint: string }> = [
  { id: "must_stay_frontier", label: "Must stay frontier", hint: "Highest accuracy bar" },
  { id: "good_enough", label: "Good enough is fine", hint: "Mid-tier models allowed" },
  { id: "cheapest_that_works", label: "Cheapest that works", hint: "Economy models allowed" },
];

export const DEFAULT_PRESET: WorkloadLine[] = [
  {
    id: "line-1",
    label: "Customer Support Bot",
    provider: "openai",
    modelId: "gpt-6.3-astra",
    requestsPerMonth: 40_000,
    avgInputTokens: 3_000,
    avgOutputTokens: 450,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.65,
    batchableShare: 0,
  },
  {
    id: "line-2",
    label: "Nightly Ticket Tagger",
    provider: "anthropic",
    modelId: "claude-fable-5.2",
    requestsPerMonth: 200_000,
    avgInputTokens: 1_200,
    avgOutputTokens: 120,
    taskType: "classification",
    qualityRequirement: "cheapest_that_works",
    repeatedPrefixShare: 0.4,
    batchableShare: 1.0,
  },
];

export const LEAN_PRESET: WorkloadLine[] = [
  {
    id: "lean-1",
    label: "Lightweight Tagging",
    provider: "together",
    modelId: "llama-3.2-3b-together",
    requestsPerMonth: 15_000,
    avgInputTokens: 350,
    avgOutputTokens: 40,
    taskType: "classification",
    qualityRequirement: "cheapest_that_works",
    repeatedPrefixShare: 0,
    batchableShare: 0,
  },
];

interface WorkloadFormProps {
  lines: WorkloadLine[];
  inferredMap?: Record<string, string[]>;
  onChange: (lines: WorkloadLine[]) => void;
  onCalculate: () => void;
}

export function WorkloadForm({
  lines,
  inferredMap = {},
  onChange,
  onCalculate,
}: WorkloadFormProps) {
  const updateLine = (index: number, patch: Partial<WorkloadLine>) => {
    const next = lines.map((line, i) => (i === index ? { ...line, ...patch } : line));
    onChange(next);
  };

  const handleProviderChange = (index: number, provider: ProviderId) => {
    const firstModel = MODEL_CATALOG.find((m) => m.provider === provider);
    updateLine(index, {
      provider,
      modelId: firstModel ? firstModel.id : "",
    });
  };

  const addLine = () => {
    const newId = `line-${Date.now()}`;
    onChange([
      ...lines,
      {
        id: newId,
        label: `Workload #${lines.length + 1}`,
        provider: "openai",
        modelId: "gpt-6.2-sol",
        requestsPerMonth: 25_000,
        avgInputTokens: 1_500,
        avgOutputTokens: 300,
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.5,
        batchableShare: 0.2,
      },
    ]);
  };

  const removeLine = (index: number) => {
    if (lines.length <= 1) return;
    onChange(lines.filter((_, i) => i !== index));
  };

  const isInferred = (lineId: string, field: string) =>
    inferredMap[lineId]?.includes(field) ?? false;

  return (
    <section aria-labelledby="workload-heading" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="workload-heading" className="text-xl font-bold text-slate-900">
            Your LLM Workloads
          </h2>
          <p className="text-sm text-slate-600">
            Add each feature or job separately. State is auto-saved in your browser.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_PRESET)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
            Load High-Spend Example
          </button>
          <button
            type="button"
            onClick={() => onChange(LEAN_PRESET)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-500" />
            Load Lean Example
          </button>
        </div>
      </div>

      <div className="space-y-5">
        {lines.map((line, index) => {
          const providerModels = MODEL_CATALOG.filter(
            (m) => m.provider === line.provider
          );

          return (
            <div
              key={line.id}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex-1">
                  <label htmlFor={`label-${line.id}`} className="sr-only">
                    Workload name
                  </label>
                  <input
                    id={`label-${line.id}`}
                    type="text"
                    value={line.label}
                    onChange={(e) => updateLine(index, { label: e.target.value })}
                    className="w-full max-w-md rounded-md border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none"
                    placeholder="e.g., Support Chat Bot"
                  />
                </div>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(index)}
                    aria-label={`Remove ${line.label}`}
                    className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label
                    htmlFor={`provider-${line.id}`}
                    className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700"
                  >
                    Current Provider
                    {isInferred(line.id, "provider") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <select
                    id={`provider-${line.id}`}
                    value={line.provider}
                    onChange={(e) =>
                      handleProviderChange(index, e.target.value as ProviderId)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`model-${line.id}`}
                    className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700"
                  >
                    Current Model
                    {isInferred(line.id, "modelId") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <select
                    id={`model-${line.id}`}
                    value={line.modelId}
                    onChange={(e) => updateLine(index, { modelId: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {providerModels.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} (${m.inputPer1M}/${m.outputPer1M} per 1M)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`task-${line.id}`}
                    className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700"
                  >
                    Task Type
                    {isInferred(line.id, "taskType") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <select
                    id={`task-${line.id}`}
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(index, { taskType: e.target.value as TaskType })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {TASK_TYPES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`reqs-${line.id}`}
                    className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700"
                  >
                    Requests / Month
                    {isInferred(line.id, "requestsPerMonth") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <input
                    id={`reqs-${line.id}`}
                    type="number"
                    min={1}
                    value={line.requestsPerMonth}
                    onChange={(e) =>
                      updateLine(index, {
                        requestsPerMonth: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`in-${line.id}`}
                    className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700"
                  >
                    Avg Input Tokens / Req
                    {isInferred(line.id, "avgInputTokens") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <input
                    id={`in-${line.id}`}
                    type="number"
                    min={1}
                    value={line.avgInputTokens}
                    onChange={(e) =>
                      updateLine(index, {
                        avgInputTokens: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`out-${line.id}`}
                    className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700"
                  >
                    Avg Output Tokens / Req
                    {isInferred(line.id, "avgOutputTokens") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <input
                    id={`out-${line.id}`}
                    type="number"
                    min={1}
                    value={line.avgOutputTokens}
                    onChange={(e) =>
                      updateLine(index, {
                        avgOutputTokens: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`qual-${line.id}`}
                    className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700"
                  >
                    Quality Requirement
                    {isInferred(line.id, "qualityRequirement") && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                        Inferred
                      </span>
                    )}
                  </label>
                  <select
                    id={`qual-${line.id}`}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(index, {
                        qualityRequirement: e.target.value as QualityRequirement,
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                  >
                    {QUALITY_LEVELS.map((q) => (
                      <option key={q.id} value={q.id}>
                        {q.label} ({q.hint})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`prefix-${line.id}`}
                    className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700"
                  >
                    <span>
                      Repeated Prefix Share (Caching)
                      {isInferred(line.id, "repeatedPrefixShare") && (
                        <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                          Inferred
                        </span>
                      )}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {Math.round(line.repeatedPrefixShare * 100)}%
                    </span>
                  </label>
                  <input
                    id={`prefix-${line.id}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(line.repeatedPrefixShare * 100)}
                    onChange={(e) =>
                      updateLine(index, {
                        repeatedPrefixShare: Number(e.target.value) / 100,
                      })
                    }
                    className="mt-2 w-full accent-emerald-700"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`batch-${line.id}`}
                    className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700"
                  >
                    <span>
                      Can Wait 24h (Batch Pricing)
                      {isInferred(line.id, "batchableShare") && (
                        <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                          Inferred
                        </span>
                      )}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {Math.round(line.batchableShare * 100)}%
                    </span>
                  </label>
                  <input
                    id={`batch-${line.id}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(line.batchableShare * 100)}
                    onChange={(e) =>
                      updateLine(index, {
                        batchableShare: Number(e.target.value) / 100,
                      })
                    }
                    className="mt-2 w-full accent-emerald-700"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={addLine}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" />
          Add Another Workload Line
        </button>

        <button
          type="button"
          onClick={onCalculate}
          className="rounded-lg bg-emerald-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
        >
          Calculate Exact Savings →
        </button>
      </div>
    </section>
  );
}