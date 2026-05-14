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
        } catch {
          // malformed frame — ignore
        }
      };

      es.onerror = () => {
        setIsConnected(false);
        es.close();
        setTimeout(connect, 5_000);
      };
    };

    connect();
    return () => {
      esRef.current?.close();
    };
  }, []);

  return (
    <main className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-sm font-bold">
            TF
          </div>
          <div>
            <h1 className="text-base font-bold text-white leading-none">TrendForge</h1>
            <p className="text-[10px] text-zinc-500 leading-none mt-0.5">
              AI Dashboard · Vercel AI Gateway
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-500">
          <span className="hidden sm:block">Powered by</span>
          <span className="bg-zinc-800 border border-zinc-700 rounded px-2 py-1 font-mono">
            xai/grok-3 → groq fallback
          </span>
        </div>
      </header>

      {/* Two-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 max-w-7xl mx-auto">
        {/* Left: Live Feed */}
        <div>
          <LiveFeed tweets={tweets} isConnected={isConnected} tick={tick} />
        </div>

        {/* Right: Trend Meter + Agent Portal */}
        <div className="flex flex-col gap-4">
          <TrendMeter signals={signals} />
          <AgentPortal tweets={tweets} />
        </div>
      </div>
    </main>
  );
}
