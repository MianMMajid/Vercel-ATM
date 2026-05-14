"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Tweet } from "@/lib/types";

interface LiveFeedProps {
  tweets: Tweet[];
  isConnected: boolean;
  tick: number;
}

export function LiveFeed({ tweets, isConnected, tick }: LiveFeedProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Live X Feed</h2>
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              isConnected ? "bg-green-400 animate-pulse" : "bg-red-400"
            }`}
          />
          <span className="text-xs text-zinc-400">
            {isConnected ? `Live · tick ${tick}` : "Connecting…"}
          </span>
        </div>
      </div>

      <ScrollArea className="h-[calc(100vh-180px)]">
        <div className="flex flex-col gap-3 pr-2">
          {tweets.map((tweet) => (
            <TweetCard key={tweet.id} tweet={tweet} />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function TweetCard({ tweet }: { tweet: Tweet }) {
  const score = tweet.trend_score ?? 0;
  const hot = score > 1500;
  const rising = score > 600;

  return (
    <Card className="bg-zinc-900 border-zinc-800 hover:border-zinc-600 transition-colors">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-xs font-bold text-white">
              {tweet.author_name[0]}
            </div>
            <div>
              <p className="text-sm font-medium text-white leading-none">
                {tweet.author_name}
              </p>
              <p className="text-xs text-zinc-500">@{tweet.author_username}</p>
            </div>
          </div>
          <div className="flex gap-1 flex-shrink-0">
            {hot && (
              <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-[10px]">
                🔥 Hot
              </Badge>
            )}
            {!hot && rising && (
              <Badge className="bg-violet-500/20 text-violet-400 border-violet-500/30 text-[10px]">
                ↑ Rising
              </Badge>
            )}
          </div>
        </div>

        <p className="text-sm text-zinc-300 leading-relaxed mb-3">{tweet.text}</p>

        <div className="flex items-center gap-4 text-xs text-zinc-500">
          <span>♥ {tweet.public_metrics.like_count.toLocaleString()}</span>
          <span>↺ {tweet.public_metrics.retweet_count.toLocaleString()}</span>
          <span>💬 {tweet.public_metrics.reply_count.toLocaleString()}</span>
          {score > 0 && (
            <span className="ml-auto text-violet-400 font-mono">
              score {score.toLocaleString()}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
