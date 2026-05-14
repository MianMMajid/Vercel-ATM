"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { TrendSignal } from "@/lib/types";

interface TrendMeterProps {
  signals: TrendSignal[];
}

const MOMENTUM_CONFIG = {
  rising: { label: "Rising", color: "text-green-400", bg: "bg-green-400", badge: "bg-green-500/20 text-green-400 border-green-500/30" },
  steady: { label: "Steady", color: "text-yellow-400", bg: "bg-yellow-400", badge: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30" },
  falling: { label: "Falling", color: "text-red-400", bg: "bg-red-400", badge: "bg-red-500/20 text-red-400 border-red-500/30" },
};

export function TrendMeter({ signals }: TrendMeterProps) {
  const maxScore = Math.max(...signals.map((s) => s.score), 1);

  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader className="pb-3">
        <CardTitle className="text-white text-base flex items-center gap-2">
          <span className="text-violet-400">◈</span> Trend Radar
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {signals.length === 0 && (
          <p className="text-zinc-500 text-sm">Analyzing feed…</p>
        )}
        {signals.map((signal) => {
          const cfg = MOMENTUM_CONFIG[signal.momentum];
          const pct = Math.round((signal.score / maxScore) * 100);
          return (
            <div key={signal.topic} className="flex flex-col gap-1">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-300 capitalize">{signal.topic}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500">{signal.tweetCount} tweets</span>
                  <Badge className={`text-[10px] ${cfg.badge}`}>{cfg.label}</Badge>
                </div>
              </div>
              <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${cfg.bg} opacity-80`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
