"use client";

import { useEffect, useRef, useState } from "react";
import { LiveFeed } from "@/components/LiveFeed";
import { TrendMeter } from "@/components/TrendMeter";
import { AgentPortal } from "@/components/AgentPortal";
import { rankTweets, calculateTrendScore } from "@/rules/trend-rules";
import type { Tweet, TrendSignal } from "@/lib/types";

export default function Dashboard() {
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [signals, setSignals] = useState<TrendSignal[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [tick, setTick] = useState(0);
  const esRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const connect = () => {
      const es = new EventSource("/api/live");
      esRef.current = es;
      es.onopen = () => setIsConnected(true);
      es.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          const scored: Tweet[] = (data.tweets ?? []).map((t: Tweet) => ({
            ...t,
            trend_score: calculateTrendScore(t),
          }));
          setTweets(rankTweets(scored));
          setSignals(data.signals ?? []);
          if (data.tick) setTick(data.tick);
        } catch { /* malformed frame */ }
      };
      es.onerror = () => {
        setIsConnected(false);
        es.close();
        setTimeout(connect, 5_000);
      };
    };
    connect();
    return () => { esRef.current?.close(); };
  }, []);

  return (
    <div className="min-h-screen bg-[#000] flex flex-col">
      {/* ── Vercel-style header ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full border-b border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.8)] backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-6 h-14 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <svg className="h-5 w-5 text-white" viewBox="0 0 76 65" fill="currentColor">
              <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
            </svg>
            <span className="text-sm font-medium text-white tracking-tight">TrendForge</span>
            <span className="hidden sm:block text-[rgba(255,255,255,0.2)] select-none">│</span>
            <span className="hidden sm:block text-xs text-[#888]">AI Dashboard</span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {/* Pipeline badges */}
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

            {/* Live indicator */}
            <div className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${isConnected ? "bg-[#50e3c2] shadow-[0_0_6px_#50e3c2]" : "bg-[#888]"}`} />
              <span className="text-xs text-[#888]">{isConnected ? `Live · ${tick > 0 ? `tick ${tick}` : "connected"}` : "Connecting…"}</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main grid ───────────────────────────────────────────────────── */}
      <main className="flex-1 mx-auto w-full max-w-[1200px] px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6">
          {/* Left: Live Feed */}
          <LiveFeed tweets={tweets} isConnected={isConnected} tick={tick} />

          {/* Right: Trend Meter + Agent Portal */}
          <div className="flex flex-col gap-4">
            <TrendMeter signals={signals} />
            <AgentPortal tweets={tweets} />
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
