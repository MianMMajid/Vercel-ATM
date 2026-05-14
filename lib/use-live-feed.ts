"use client";

import { useEffect, useRef, useState } from "react";
import { rankTweets, calculateTrendScore } from "@/rules/trend-rules";
import type { Tweet, TrendSignal } from "@/lib/types";

export function useLiveFeed() {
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

  return { tweets, signals, isConnected, tick };
}
