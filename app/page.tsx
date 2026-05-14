"use client";

import Link from "next/link";
import { LiveFeed } from "@/components/LiveFeed";
import { TrendMeter } from "@/components/TrendMeter";
import { useLiveFeed } from "@/lib/use-live-feed";

export default function Dashboard() {
  const { tweets, signals, isConnected, tick } = useLiveFeed();

  return (
    <div className="min-h-screen bg-[#000] flex flex-col">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.8)] backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-6 h-14 flex items-center justify-between">
          {/* Logo + nav */}
          <div className="flex items-center gap-1">
            <svg className="h-4 w-4 text-white mr-2" viewBox="0 0 76 65" fill="currentColor">
              <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
            </svg>
            <span className="text-sm text-white px-2 py-1">Dashboard</span>
            <span className="text-[#333]">/</span>
            <Link
              href="/agent"
              className="text-sm text-[#555] hover:text-[#888] transition-colors px-2 py-1 rounded hover:bg-[rgba(255,255,255,0.04)]"
            >
              Agent Portal
            </Link>
          </div>

          {/* Right */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] text-[#888]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0070f3]" />
                OpenAI Advisor
              </span>
              <span className="text-[rgba(255,255,255,0.2)]">→</span>
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] text-[#888]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b00]" />
                Anthropic Executor
              </span>
              <span className="text-[rgba(255,255,255,0.2)]">via</span>
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[rgba(0,112,243,0.3)] bg-[rgba(0,112,243,0.08)] text-[#0070f3]">
                Vercel AI Gateway
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${isConnected ? "bg-[#50e3c2] shadow-[0_0_6px_#50e3c2]" : "bg-[#888]"}`} />
              <span className="text-xs text-[#888]">
                {isConnected ? `Live · ${tick > 0 ? `tick ${tick}` : "connected"}` : "Connecting…"}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main grid ───────────────────────────────────────────────────── */}
      <main className="flex-1 mx-auto w-full max-w-[1200px] px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">

          {/* Left: Live Feed */}
          <LiveFeed tweets={tweets} isConnected={isConnected} tick={tick} />

          {/* Right: Trend meter + Agent CTA */}
          <div className="flex flex-col gap-4">
            <TrendMeter signals={signals} />

            {/* Agent Portal CTA */}
            <Link
              href="/agent"
              className="group rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#111] hover:bg-[#161616] hover:border-[rgba(255,255,255,0.14)] transition-all p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-md bg-[rgba(0,112,243,0.1)] border border-[rgba(0,112,243,0.2)] flex items-center justify-center">
                    <svg className="h-3.5 w-3.5 text-[#0070f3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-white">Agent Portal</span>
                </div>
                <svg className="h-4 w-4 text-[#555] group-hover:text-[#888] group-hover:translate-x-0.5 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>

              <p className="text-xs text-[#555] leading-relaxed">
                Ask anything about the live feed — viral strategy, what to build, trend predictions, monetization.
              </p>

              <div className="flex items-center gap-1.5 text-[10px]">
                <span className="px-1.5 py-0.5 rounded border border-[rgba(0,112,243,0.2)] bg-[rgba(0,112,243,0.06)] text-[#0070f3]">OpenAI Advisor</span>
                <span className="text-[#333]">→</span>
                <span className="px-1.5 py-0.5 rounded border border-[rgba(255,107,0,0.2)] bg-[rgba(255,107,0,0.06)] text-[#ff6b00]">Anthropic Executor</span>
              </div>
            </Link>
          </div>
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="border-t border-[rgba(255,255,255,0.08)] py-4">
        <div className="mx-auto max-w-[1200px] px-6 flex items-center justify-between">
          <span className="text-xs text-[#555]">TrendForge</span>
          <span className="text-xs text-[#555]">Powered by <span className="text-[#888]">Vercel AI Gateway</span></span>
        </div>
      </footer>
    </div>
  );
}
