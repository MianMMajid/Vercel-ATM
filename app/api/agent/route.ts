import { streamText } from "ai";
import { gateway } from "@ai-sdk/gateway";
import { EXECUTION_RULES, enforceRules } from "@/rules/execution-rules";
import { PAST_TRENDS } from "@/lib/hardcoded-data";
import type { Tweet } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  enforceRules();

  const { tweets, question } = (await req.json()) as {
    tweets: Tweet[];
    question?: string;
  };

  const topTweets = tweets.slice(0, 8).map((t) => ({
    text: t.text,
    author: t.author_username,
    likes: t.public_metrics.like_count,
    retweets: t.public_metrics.retweet_count,
    score: t.trend_score ?? 0,
  }));

  const userQuestion = question?.trim() || "Analyze trends and recommend 3 project blueprints.";

  const prompt = `You are TrendForge Agent — an elite AI hackathon scout and trend analyst.

RULES: ${JSON.stringify(EXECUTION_RULES, null, 2)}

LIVE X FEED (ranked by trend score):
${JSON.stringify(topTweets, null, 2)}

PAST WINNING TRENDS:
${JSON.stringify(PAST_TRENDS, null, 2)}

USER QUERY: ${userQuestion}

YOUR TASK:
1. Apply rules-engine thinking first (lightweight analysis before deep reasoning).
2. Identify 3 emerging trends about to explode in the next 48 hours.
3. For each trend, predict WHY it will win (signal strength, timing, community momentum).
4. Recommend 3 full project blueprints with:
   - Name + one-line pitch
   - Tech stack (must include Vercel AI Gateway)
   - Vercel AI Gateway specific tip (routing/caching/streaming trick)
   - Estimated build time for a hackathon
   - Monetization angle
   - Hackathon fit score (1-10)

Respond in valid JSON only. No markdown. No explanation outside JSON.

{
  "predictedTrends": ["trend1", "trend2", "trend3"],
  "trendRationale": ["why1", "why2", "why3"],
  "blueprints": [
    {
      "name": "Project Name",
      "description": "One-line pitch",
      "techStack": ["Next.js", "Vercel AI Gateway", "..."],
      "gatewayTip": "Use gateway() with order: ['xai', 'groq'] for Grok-3 → Groq fallback",
      "buildTime": "35 minutes",
      "monetization": "...",
      "hackathonFit": 9
    }
  ],
  "summary": "Two-sentence executive summary of the trend landscape."
}`;

  const result = streamText({
    model: gateway("xai/grok-3"),
    prompt,
    temperature: 0.7,
    providerOptions: {
      gateway: {
        // Grok-3 primary → Groq LLaMA fallback
        order: ["xai", "groq"],
        models: ["groq/llama-3.3-70b-versatile"],
        tags: ["feature:agent", "app:trendforge"],
        // Cache identical trend analyses for 5 minutes
        cacheControl: "max-age=300",
      },
    },
  });

  return result.toTextStreamResponse();
}
