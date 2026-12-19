import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  INTAKE_SYSTEM_PROMPT,
  MAX_INTAKE_CHARS,
  validateAndSanitizeIntake,
} from "@/lib/intake-sanitizer";
import {
  canSpendDailyBudget,
  checkIpRateLimit,
  recordDailySpend,
} from "@/lib/rate-limit";

const RequestBodySchema = z.object({
  description: z.string().trim().min(10).max(MAX_INTAKE_CHARS),
});

function getClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "local";
}

function stripMarkdownFences(text: string): string {
  return text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function callLlmExtractor(description: string): Promise<{
  rawText: string;
  estimatedCostUsd: number;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);

  try {
    if (process.env.GEMINI_API_KEY) {
      const model = process.env.GEMINI_INTAKE_MODEL ?? "gemini-3.5-flash-lite";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        process.env.GEMINI_API_KEY
      )}`;

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: description }] }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 1200,
            responseMimeType: "application/json",
          },
        }),
      });

      if (!res.ok) {
        throw new Error(`Gemini API returned ${res.status}`);
      }

      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      return { rawText: text, estimatedCostUsd: 0.002 };
    }

    if (process.env.OPENAI_API_KEY) {
      const model = process.env.OPENAI_INTAKE_MODEL ?? "gpt-4o-mini";
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          temperature: 0.1,
          max_tokens: 1200,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: INTAKE_SYSTEM_PROMPT },
            { role: "user", content: description },
          ],
        }),
      });

      if (!res.ok) {
        throw new Error(`OpenAI API returned ${res.status}`);
      }

      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      return {
        rawText: json.choices?.[0]?.message?.content ?? "",
        estimatedCostUsd: 0.003,
      };
    }

    throw new Error("NO_LLM_KEY_CONFIGURED");
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: NextRequest) {
  if (process.env.AI_INTAKE_DISABLED === "true") {
    return NextResponse.json(
      {
        fallback: true,
        error: "AI intake is currently turned off. Please use the manual form below.",
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  const rate = checkIpRateLimit(`intake:${ip}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        fallback: true,
        error: `Rate limit reached. Try again in ${rate.retryAfterSec}s or fill the manual form below.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { fallback: true, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const validBody = RequestBodySchema.safeParse(body);
  if (!validBody.success) {
    return NextResponse.json(
      {
        fallback: true,
        error: `Please describe your workload in 10 to ${MAX_INTAKE_CHARS} characters.`,
      },
      { status: 400 }
    );
  }

  if (!canSpendDailyBudget(0.003)) {
    return NextResponse.json(
      {
        fallback: true,
        error:
          "Daily AI intake budget cap reached to protect costs. Please fill out the manual form below—it works identically!",
      },
      { status: 503 }
    );
  }

  try {
    const { rawText, estimatedCostUsd } = await callLlmExtractor(
      validBody.data.description
    );
    recordDailySpend(estimatedCostUsd);

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(stripMarkdownFences(rawText));
    } catch {
      return NextResponse.json(
        {
          fallback: true,
          error:
            "AI returned unparseable output. Please use the manual workload form below.",
        },
        { status: 502 }
      );
    }

    const sanitized = validateAndSanitizeIntake(parsedJson);
    if (!sanitized.ok) {
      return NextResponse.json(
        {
          fallback: true,
          error: `${sanitized.error} Please review or enter fields manually below.`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      fallback: false,
      ...sanitized.data,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    const friendly =
      message === "NO_LLM_KEY_CONFIGURED"
        ? "AI intake is not configured on this server. Use the manual form below."
        : message.includes("abort")
        ? "AI intake timed out after 12s. Please use the manual form below."
        : "AI intake temporarily unavailable. Please fill the manual form below.";

    return NextResponse.json({ fallback: true, error: friendly }, { status: 503 });
  }
}