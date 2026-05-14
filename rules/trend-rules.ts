import type { Tweet } from "@/lib/types";

const TREND_KEYWORDS = [
  "ai agent", "vercel", "gateway", "oracle", "security", "zkTLS",
  "hackathon", "crewai", "langgraph", "mcp", "llm", "autonomous",
  "on-chain", "web3", "groq", "grok", "cursor", "copilot",
];

export function calculateTrendScore(tweet: Tweet): number {
  let score =
    tweet.public_metrics.like_count * 2 +
    tweet.public_metrics.retweet_count * 3 +
    tweet.public_metrics.reply_count * 1;

  const lowerText = tweet.text.toLowerCase();
  const keywordHits = TREND_KEYWORDS.filter((k) => lowerText.includes(k)).length;
  score += keywordHits * 50;

  // Recency boost: tweets < 1h old get +100
  const ageMs = Date.now() - new Date(tweet.created_at).getTime();
  if (ageMs < 3_600_000) score += 100;

  return score;
}

export function rankTweets(tweets: Tweet[]): Tweet[] {
  return [...tweets].sort(
    (a, b) => calculateTrendScore(b) - calculateTrendScore(a)
  );
}

export function extractTrendingTopics(tweets: Tweet[]): string[] {
  const counts: Record<string, number> = {};
  for (const tweet of tweets) {
    const lowerText = tweet.text.toLowerCase();
    for (const keyword of TREND_KEYWORDS) {
      if (lowerText.includes(keyword)) {
        counts[keyword] = (counts[keyword] ?? 0) + calculateTrendScore(tweet);
      }
    }
  }
  return Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 6)
    .map(([k]) => k);
}
