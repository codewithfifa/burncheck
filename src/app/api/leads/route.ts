import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { optimizeWorkload } from "@/lib/cost-engine";
import { checkIpRateLimit } from "@/lib/rate-limit";
import { getSupabaseServer } from "@/lib/supabase-server";
import { WorkloadLineSchema } from "@/types/workload";

const LeadRequestSchema = z.object({
  email: z.string().trim().email().max(200),
  companyName: z.string().trim().max(120).optional().default(""),
  role: z.string().trim().max(80).optional().default(""),
  spendBand: z
    .enum(["under_100", "100_to_1k", "1k_to_10k", "over_10k", "unspecified"])
    .optional()
    .default("unspecified"),
  intent: z
    .enum(["save_report", "meterline_call", "price_alert"])
    .optional()
    .default("save_report"),
  lines: z.array(WorkloadLineSchema).min(1).max(10),
});

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

function fmtUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkIpRateLimit(`lead:${ip}`, 5, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many submissions. Please wait ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = LeadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid work email and valid workload lines." },
      { status: 400 }
    );
  }

  const { email, companyName, role, spendBand, intent, lines } = parsed.data;

  let summary;
  try {
    summary = optimizeWorkload(lines);
  } catch {
    return NextResponse.json(
      { error: "Invalid model selection in workload." },
      { status: 400 }
    );
  }

  try {
    const supabase = getSupabaseServer();
    const { data, error } = await supabase
      .from("reports")
      .insert({
        email,
        company_name: companyName || null,
        role: role || null,
        spend_band: spendBand,
        intent,
        workload_lines: lines,
        summary,
        current_monthly_spend: summary.currentMonthlySpend,
        optimized_monthly_spend: summary.optimizedListMonthlySpend,
        monthly_savings: summary.totalListMonthlySavings,
        annual_savings: summary.totalAnnualListSavings,
      })
      .select("id")
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Insert failed");
    }

    const origin =
      process.env.NEXT_PUBLIC_APP_URL ??
      req.nextUrl.origin ??
      "http://localhost:3000";
    const reportUrl = `${origin.replace(/\/$/, "")}/r/${data.id}`;

    let emailSent = false;
    let emailNote = "Report saved.";

    if (process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        const from = process.env.RESEND_FROM_EMAIL ?? "BurnCheck <onboarding@resend.dev>";
        const result = await resend.emails.send({
          from,
          to: email,
          subject: `Your BurnCheck LLM Audit: Save ${fmtUsd(summary.totalListMonthlySavings)}/mo`,
          html: `
            <div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#0f172a;">
              <h2>Your BurnCheck LLM Cost Audit</h2>
              <p>Current spend: <strong>${fmtUsd(summary.currentMonthlySpend)}/mo</strong></p>
              <p>Optimized spend: <strong>${fmtUsd(summary.optimizedListMonthlySpend)}/mo</strong></p>
              <p>Potential annual savings: <strong style="color:#047857;">${fmtUsd(summary.totalAnnualListSavings)}/yr</strong></p>
              <p style="margin:24px 0;">
                <a href="${reportUrl}" style="background:#047857;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">
                  View Shareable Report
                </a>
              </p>
              ${
                summary.totalListMonthlySavings >= 1000
                  ? `<p>Because your workload saves over $1,000/mo, Meterline can add a flat 20% committed-capacity discount on top—reply to this email to book a 15-min architecture review.</p>`
                  : ""
              }
              <p style="font-size:12px;color:#64748b;">Shared public links strip your email and company name automatically.</p>
            </div>
          `,
        });

        if (!result.error) {
          emailSent = true;
          emailNote = "Report link emailed via Resend.";
        } else {
          emailNote =
            "Report saved! (Resend free sandbox only delivers to your verified Resend email.)";
        }
      } catch {
        emailNote = "Report saved! Email delivery skipped due to provider limit.";
      }
    }

    return NextResponse.json({
      id: data.id,
      reportUrl,
      emailSent,
      emailNote,
    });
  } catch (err) {
    console.error("Lead save error:", err);
    return NextResponse.json(
      { error: "Could not save report right now. Please check DB configuration." },
      { status: 500 }
    );
  }
}