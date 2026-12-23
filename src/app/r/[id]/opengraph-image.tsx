import { ImageResponse } from "next/og";
import { getSupabaseServer } from "@/lib/supabase-server";

export const alt = "BurnCheck LLM Cost Audit Savings Report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function fmtUsd(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let current = "$0";
  let optimized = "$0";
  let monthlySavings = "$0";
  let annualSavings = "$0";

  try {
    const supabase = getSupabaseServer();
    const { data } = await supabase
      .from("reports")
      .select(
        "current_monthly_spend, optimized_monthly_spend, monthly_savings, annual_savings"
      )
      .eq("id", id)
      .single();

    if (data) {
      current = fmtUsd(Number(data.current_monthly_spend));
      optimized = fmtUsd(Number(data.optimized_monthly_spend));
      monthlySavings = fmtUsd(Number(data.monthly_savings));
      annualSavings = fmtUsd(Number(data.annual_savings));
    }
  } catch {
    // fallback card if DB unreachable
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0f172a",
          color: "#ffffff",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              backgroundColor: "#047857",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 800,
            }}
          >
            B
          </div>
          <div style={{ display: "flex", fontSize: "28px", fontWeight: 700 }}>
            BurnCheck by Meterline
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", fontSize: "24px", color: "#94a3b8" }}>
            POTENTIAL ANNUAL LLM SAVINGS
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "84px",
              fontWeight: 800,
              color: "#34d399",
              lineHeight: 1.05,
            }}
          >
            {annualSavings}/yr
          </div>
          <div style={{ display: "flex", fontSize: "30px", color: "#e2e8f0" }}>
            {monthlySavings}/mo saved · {current}/mo → {optimized}/mo
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "20px",
            color: "#94a3b8",
            borderTop: "1px solid #334155",
            paddingTop: "20px",
          }}
        >
          <div style={{ display: "flex" }}>
            Model Downgrade · Routing · Caching · Batch Pricing
          </div>
          <div style={{ display: "flex", color: "#34d399" }}>
            Verified Dec 2026 Rates
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}