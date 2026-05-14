"use client";

import { ScrollArea } from "@/components/ui/scroll-area";
import type { Tweet } from "@/lib/types";

interface LiveFeedProps {
  tweets: Tweet[];
  isConnected: boolean;
  tick: number;
}

export function LiveFeed({ tweets, isConnected, tick }: LiveFeedProps) {
  return (
    <section>
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-medium text-white">Live X Feed</h2>
          <span className="text-xs text-[#555] font-mono">{tweets.length} posts</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`h-1.5 w-1.5 rounded-full transition-colors ${isConnected ? "bg-[#50e3c2] animate-pulse" : "bg-[#555]"}`} />
          <span className="text-xs text-[#555]">
            {isConnected ? (tick > 0 ? `Refreshed ${tick}×` : "Live") : "Reconnecting…"}
          </span>
        </div>
      </div>

      <ScrollArea className="h-[calc(100vh-160px)]">
        <div className="flex flex-col gap-2 pr-2">
          {tweets.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 gap-2">
              <div className="h-4 w-4 border-2 border-[rgba(255,255,255,0.1)] border-t-[#0070f3] rounded-full animate-spin" />
              <p className="text-xs text-[#555]">Connecting to live feed…</p>
            </div>
          )}
          {tweets.map((tweet, i) => (
            <TweetCard key={tweet.id} tweet={tweet} rank={i + 1} />
          ))}
        </div>
      </ScrollArea>
    </section>
  );
}

function TweetCard({ tweet, rank }: { tweet: Tweet; rank: number }) {
  const score = tweet.trend_score ?? 0;
  const isHot = score > 1500;
  const isRising = score > 600 && !isHot;

  const timeAgo = (() => {
    const ms = Date.now() - new Date(tweet.created_at).getTime();
    const m = Math.floor(ms / 60000);
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h / 24)}d ago`;
  })();

  return (
    <article className="group relative rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#111] hover:border-[rgba(255,255,255,0.16)] hover:bg-[#161616] transition-all duration-150 p-4">
      {/* Rank + hot glow */}
      {isHot && (
        <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-[rgba(255,0,128,0.03)] to-transparent pointer-events-none" />
      )}

      {/* Author row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          {/* Avatar */}
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#0070f3] to-[#50e3c2] flex items-center justify-center text-[11px] font-semibold text-white flex-shrink-0">
            {tweet.author_name[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white leading-none truncate">{tweet.author_name}</p>
            <p className="text-xs text-[#555] leading-none mt-0.5">@{tweet.author_username} · {timeAgo}</p>
          </div>
        </div>

        {/* Signal badge */}
        <div className="flex-shrink-0 flex gap-1">
          {isHot && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded border border-[rgba(255,0,128,0.3)] bg-[rgba(255,0,128,0.08)] text-[#ff0080]">
              Hot
            </span>
          )}
          {isRising && (
            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded border border-[rgba(0,112,243,0.3)] bg-[rgba(0,112,243,0.08)] text-[#0070f3]">
              Rising
            </span>
          )}
          <span className="text-[10px] font-mono text-[#555] px-1.5 py-0.5">#{rank}</span>
        </div>
      </div>

      {/* Tweet text */}
      <p className="text-sm text-[rgba(255,255,255,0.8)] leading-relaxed mb-3">{tweet.text}</p>

      {/* Metrics */}
      <div className="flex items-center gap-5 text-xs text-[#555]">
        <span className="flex items-center gap-1">
          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          {tweet.public_metrics.like_count.toLocaleString()}
        </span>
        <span className="flex items-center gap-1">
          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {tweet.public_metrics.retweet_count.toLocaleString()}
        </span>
        <span className="flex items-center gap-1">
          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          {tweet.public_metrics.reply_count.toLocaleString()}
        </span>
        {score > 0 && (
          <span className="ml-auto font-mono text-[#0070f3]">
            {score.toLocaleString()} pts
          </span>
        )}
      </div>
    </article>
  );
}
