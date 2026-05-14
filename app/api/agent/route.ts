import { generateText, streamText } from "ai";
import { gateway } from "@ai-sdk/gateway";
import { EXECUTION_RULES, enforceRules } from "@/rules/execution-rules";
import { PAST_TRENDS } from "@/lib/hardcoded-data";
import type { Tweet } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ─── Step 1: Advisor (OpenAI) ────────────────────────────────────────────────
// Fast signal analysis. Reads the feed, scores trends, produces a structured
// brief that the executor will expand into full blueprints.
async function runAdvisor(tweets: Tweet[], question: string): Promise<string> {
  const topTweets = tweets.slice(0, 10).map((t) => ({
    text: t.text,
    author: t.author_username,
    likes: t.public_metrics.like_count,
    retweets: t.public_metrics.retweet_count,
    score: t.trend_score ?? 0,
  }));

  const { text } = await generateText({
    model: gateway("openai/gpt-5.4"),
    temperature: 0.3, // low temp — advisor must be precise and analytical
    prompt: `You are the TrendForge Advisor — a strategic analyst powered by OpenAI.
Your job: rapidly scan the live X feed and produce a concise structured brief.
The Executor (Anthropic Claude) will use your brief to generate detailed blueprints.

LIVE X FEED:
${JSON.stringify(topTweets, null, 2)}

PAST WINNING TRENDS:
${JSON.stringify(PAST_TRENDS, null, 2)}

USER QUERY: ${question}

PRODUCE A BRIEF (JSON only, no markdown):
{
  "topSignals": [
    { "topic": "string", "strength": "high|medium|low", "evidence": "one sentence why" }
  ],
  "predictedTrends": ["trend1", "trend2", "trend3"],
  "trendRationale": ["why1", "why2", "why3"],
  "recommendedAngles": [
    { "angle": "project concept", "targetHackathon": "hackathon name", "winProbability": "high|medium" }
  ],
  "advisorSummary": "Two-sentence strategic overview."
}`,
    providerOptions: {
      gateway: {
        order: ["openai", "azure-openai"],
        tags: ["role:advisor", "app:trendforge"],
        cacheControl: "max-age=120", // 2-min cache on advisor briefs
      },
    },
  });

  return text;
}

// ─── Step 2: Executor (Anthropic) ────────────────────────────────────────────
// Deep generation. Takes the advisor's brief + raw data, streams back
// complete project blueprints with full tech stacks and gateway tips.
function runExecutor(advisorBrief: string, tweets: Tweet[], question: string) {
  const topTweets = tweets.slice(0, 8).map((t) => ({
    text: t.text,
    score: t.trend_score ?? 0,
  }));

  return streamText({
    model: gateway("anthropic/claude-sonnet-4.6"),
    temperature: 0.7,
    prompt: `You are the TrendForge Executor — a senior product architect powered by Anthropic Claude.
The Advisor (OpenAI) has already analyzed the live feed and produced the brief below.
Your job: expand that brief into 3 detailed, actionable project blueprints.

ADVISOR BRIEF (from OpenAI):
${advisorBrief}

RAW FEED CONTEXT:
${JSON.stringify(topTweets, null, 2)}

EXECUTION RULES: ${JSON.stringify(EXECUTION_RULES)}

USER QUERY: ${question}

REQUIREMENTS FOR EACH BLUEPRINT:
- Tech stack must include Vercel AI Gateway
- Include a specific gateway tip (routing/caching/streaming/fallback trick)
- Monetization must be concrete (not "freemium" — name the actual revenue line)
- Hackathon fit score 1–10 with one-line justification

OUTPUT VALID JSON ONLY. No markdown fences. No explanation outside JSON.

{
  "predictedTrends": ["trend1", "trend2", "trend3"],
  "trendRationale": ["why1", "why2", "why3"],
  "blueprints": [
    {
      "name": "Project Name",
      "description": "One-line pitch",
      "techStack": ["Next.js 16", "Vercel AI Gateway", "..."],
      "gatewayTip": "Use gateway() with order:['anthropic','openai'] + cacheControl:'max-age=600' for repeated blueprint queries",
      "buildTime": "35 minutes",
      "monetization": "Specific revenue line",
      "hackathonFit": 9,
      "hackathonJustification": "Why this wins"
    }
  ],
  "advisorInsight": "One sentence from the OpenAI advisor brief that drove these recommendations.",
  "summary": "Two-sentence executive summary."
}`,
    providerOptions: {
      gateway: {
        order: ["anthropic", "openai"], // Claude primary → GPT fallback
        tags: ["role:executor", "app:trendforge"],
        // No cache on executor — output varies with advisor brief
      },
    },
  });
}

// ─── Route Handler ────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  enforceRules();

  const { tweets, question } = (await req.json()) as {
    tweets: Tweet[];
    question?: string;
  };

  const userQuestion = question?.trim() || "Analyze trends and recommend 3 project blueprints.";

  // Step 1: Advisor (OpenAI) — fast, non-streaming analysis
  const advisorBrief = await runAdvisor(tweets, userQuestion);

  // Step 2: Executor (Anthropic Claude) — streams detailed blueprints to client
  const result = runExecutor(advisorBrief, tweets, userQuestion);

  return result.toTextStreamResponse();
}
