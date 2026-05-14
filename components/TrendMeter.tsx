"use client";

import type { TrendSignal } from "@/lib/types";

interface TrendMeterProps {
  signals: TrendSignal[];
}

const MOMENTUM_STYLES = {
  rising: {
    bar: "bg-[#50e3c2]",
    badge: "border-[rgba(80,227,194,0.3)] bg-[rgba(80,227,194,0.08)] text-[#50e3c2]",
    label: "Rising",
    dot: "bg-[#50e3c2]",
  },
  steady: {
    bar: "bg-[#0070f3]",
    badge: "border-[rgba(0,112,243,0.3)] bg-[rgba(0,112,243,0.08)] text-[#0070f3]",
    label: "Steady",
    dot: "bg-[#0070f3]",
  },
  falling: {
    bar: "bg-[#888]",
    badge: "border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.04)] text-[#555]",
    label: "Falling",
    dot: "bg-[#555]",
  },
};

export function TrendMeter({ signals }: TrendMeterProps) {
  const maxScore = Math.max(...signals.map((s) => s.score), 1);

  return (
    <section className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#111] p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-white">Trend Radar</h2>
        <span className="text-xs text-[#555]">{signals.length} signals</span>
      </div>

      {/* Signals */}
      <div className="flex flex-col gap-3">
        {signals.length === 0 && (
          <div className="flex items-center gap-2 py-2">
            <div className="h-3 w-3 border border-[rgba(255,255,255,0.1)] border-t-[#0070f3] rounded-full animate-spin" />
            <span className="text-xs text-[#555]">Analyzing feed…</span>
          </div>
        )}

        {signals.map((signal, i) => {
          const cfg = MOMENTUM_STYLES[signal.momentum];
          const pct = Math.max(4, Math.round((signal.score / maxScore) * 100));

          return (
            <div key={signal.topic}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
                  <span className="text-xs text-[rgba(255,255,255,0.8)] capitalize font-medium">{signal.topic}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-[#555] font-mono">{signal.tweetCount}t</span>
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${cfg.badge}`}>
                    {cfg.label}
                  </span>
                </div>
              </div>

              {/* Bar */}
              <div className="h-1 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${cfg.bar}`}
                  style={{ width: `${pct}%`, opacity: 0.7 + 0.3 * (1 - i / signals.length) }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
