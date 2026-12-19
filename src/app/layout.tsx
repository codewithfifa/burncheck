import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BurnCheck by Meterline — Free LLM Cost Audit",
  description:
    "Audit your LLM API spend across OpenAI, Anthropic, Gemini, Mistral, DeepSeek, and Together AI with deterministic caching, batch, and routing math.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.className}>
      <body className="antialiased bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
