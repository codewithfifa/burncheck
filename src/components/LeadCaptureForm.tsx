"use client";

import React, { useState } from "react";
import { Check, Copy, ExternalLink, Loader2, Mail } from "lucide-react";
import { WorkloadLine } from "@/types/workload";

interface LeadCaptureFormProps {
  lines: WorkloadLine[];
  monthlySavings: number;
  intent: "save_report" | "meterline_call" | "price_alert";
}

export function LeadCaptureForm({
  lines,
  monthlySavings,
  intent,
}: LeadCaptureFormProps) {
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("unspecified");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [emailNote, setEmailNote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isHighSavings = monthlySavings >= 1000;
  const isPriceAlert = intent === "price_alert" || monthlySavings < 50;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          companyName,
          role,
          spendBand,
          intent,
          lines,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        reportUrl?: string;
        emailNote?: string;
      };

      if (!res.ok || !data.reportUrl) {
        setError(data.error ?? "Failed to save report.");
        return;
      }

      setSavedUrl(data.reportUrl);
      setEmailNote(data.emailNote ?? "Saved!");
    } catch {
      setError("Network error while saving report.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!savedUrl) return;
    await navigator.clipboard.writeText(savedUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="save-report-section"
      aria-labelledby="save-report-heading"
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="space-y-1">
        <h3 id="save-report-heading" className="text-lg font-bold text-slate-900">
          {isHighSavings
            ? "Save Your Report & Request a Meterline Savings Review"
            : isPriceAlert
            ? "Get Notified When Prices Drop for Your Stack"
            : "Save & Share This Cost Audit"}
        </h3>
        <p className="text-sm text-slate-600">
          We’ll email you a permanent link and generate a public URL with your email and company
          name stripped out.
        </p>
      </div>

      {savedUrl ? (
        <div
          role="status"
          className="mt-5 space-y-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4"
        >
          <p className="text-sm font-semibold text-emerald-950">{emailNote}</p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              readOnly
              aria-label="Shareable report URL"
              value={savedUrl}
              className="min-w-0 flex-1 rounded-md border border-emerald-300 bg-white px-3 py-2 text-xs font-mono text-slate-800"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md border border-emerald-700 bg-white px-3 py-2 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy Link"}
            </button>
            <a
              href={savedUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Open Public Report
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lead-email" className="mb-1 block text-xs font-medium text-slate-700">
              Work Email *
            </label>
            <input
              id="lead-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lead-company" className="mb-1 block text-xs font-medium text-slate-700">
              Company Name (Optional, stripped from public URL)
            </label>
            <input
              id="lead-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Acme AI"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lead-role" className="mb-1 block text-xs font-medium text-slate-700">
              Your Role (Optional)
            </label>
            <input
              id="lead-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="CTO / Lead Engineer / Founder"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="lead-spend" className="mb-1 block text-xs font-medium text-slate-700">
              Monthly LLM Spend Band (Optional)
            </label>
            <select
              id="lead-spend"
              value={spendBand}
              onChange={(e) => setSpendBand(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
            >
              <option value="unspecified">Prefer not to say</option>
              <option value="under_100">Under $100 / mo</option>
              <option value="100_to_1k">$100 – $1,000 / mo</option>
              <option value="1k_to_10k">$1,000 – $10,000 / mo</option>
              <option value="over_10k">$10,000+ / mo</option>
            </select>
          </div>

          {error && (
            <p role="alert" className="sm:col-span-2 text-xs font-medium text-rose-700">
              {error}
            </p>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving &amp; Generating Link...
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4" />
                  {isHighSavings
                    ? "Save Report & Book Meterline Call"
                    : isPriceAlert
                    ? "Save Report & Enable Price Alerts"
                    : "Email Me & Create Public Link"}
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}