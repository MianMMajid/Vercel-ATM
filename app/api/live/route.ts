import { HARDCODED_TWEETS } from "@/lib/hardcoded-data";
import { rankTweets, extractTrendingTopics, calculateTrendScore } from "@/rules/trend-rules";
import type { Tweet, TrendSignal } from "@/lib/types";

export const runtime = "edge";
export const dynamic = "force-dynamic";

async function fetchLiveTweets(): Promise<Tweet[]> {
  const token = process.env.X_BEARER_TOKEN;
  if (!token) return HARDCODED_TWEETS;

  try {
    const query = encodeURIComponent(
      "(AI agent OR hackathon OR \"Vercel AI Gateway\" OR zkTLS OR \"on-chain agent\") lang:en -is:retweet"
    );
    const url = `https://api.twitter.com/2/tweets/search/recent?query=${query}&max_results=20&tweet.fields=created_at,public_metrics,author_id&expansions=author_id&user.fields=name,username`;

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 0 },
    });

    if (!res.ok) return HARDCODED_TWEETS;

    const data = await res.json();
    const users: Record<string, { name: string; username: string }> = {};
    for (const u of data.includes?.users ?? []) {
      users[u.id] = { name: u.name, username: u.username };
    }

    return (data.data ?? []).map((t: any) => ({
      id: t.id,
      text: t.text,
      author_name: users[t.author_id]?.name ?? "Unknown",
      author_username: users[t.author_id]?.username ?? "unknown",
      created_at: t.created_at,
      public_metrics: t.public_metrics,
    }));
  } catch {
    return HARDCODED_TWEETS;
  }
}

function buildTrendSignals(tweets: Tweet[]): TrendSignal[] {
  const topics = extractTrendingTopics(tweets);
  return topics.map((topic) => {
    const relevant = tweets.filter((t) =>
      t.text.toLowerCase().includes(topic)
    );
    const totalScore = relevant.reduce((s, t) => s + calculateTrendScore(t), 0);
    return {
      topic,
      score: totalScore,
      momentum: totalScore > 2000 ? "rising" : totalScore > 800 ? "steady" : "falling",
      tweetCount: relevant.length,
    };
  });
}

export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (payload: object) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(payload)}\n\n`)
        );
      };

      // Initial burst
      const tweets = await fetchLiveTweets();
      const ranked = rankTweets(tweets);
      const signals = buildTrendSignals(tweets);
      send({ type: "init", tweets: ranked, signals });

      // Poll every 15s
      let ticks = 0;
      const timer = setInterval(async () => {
        ticks++;
        const fresh = await fetchLiveTweets();
        const refreshed = rankTweets(fresh);
        const freshSignals = buildTrendSignals(fresh);
        send({ type: "update", tweets: refreshed, signals: freshSignals, tick: ticks });

        if (ticks >= 20) {
          clearInterval(timer);
          controller.close();
        }
      }, 15_000);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
