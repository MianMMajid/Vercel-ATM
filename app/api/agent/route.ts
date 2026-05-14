import { generateText, streamText } from "ai";
import { gateway } from "@ai-sdk/gateway";
import { createOpenAI } from "@ai-sdk/openai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createXai } from "@ai-sdk/xai";
import { EXECUTION_RULES, enforceRules } from "@/rules/execution-rules";
import { PAST_TRENDS } from "@/lib/hardcoded-data";
import type { Tweet } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// ─── Model resolution ─────────────────────────────────────────────────────────
// Priority: Vercel AI Gateway → direct provider SDK (BYOK)
// Gateway is used when AI_GATEWAY_API_KEY is set AND credits are available.
// Direct SDK is the fallback when gateway free tier is restricted.

function getAdvisorModel() {
  // Advisor: OpenAI GPT — gateway first, then direct key, then xAI fallback
  if (process.env.OPENAI_API_KEY) {
    const openai = createOpenAI({ apiKey: process.env.OPENAI_API_KEY });
    return openai("gpt-4o");
  }
  if (process.env.XAI_API_KEY) {
    // xAI Grok as advisor stand-in when no OpenAI key
    const xai = createXai({ apiKey: process.env.XAI_API_KEY });
    return xai("grok-3-fast");
  }
  // Gateway path — requires paid credits or BYOK configured in dashboard
  return gateway("openai/gpt-5.4");
}

function getExecutorModel() {
  // Executor: Anthropic Claude — direct key first, then gateway
  if (process.env.ANTHROPIC_API_KEY) {
    const anthropic = createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    return anthropic("claude-sonnet-4-5");
  }
  // Gateway path — requires paid credits or BYOK configured in dashboard
  return gateway("anthropic/claude-sonnet-4.6");
}

function getAdvisorLabel() {
  if (process.env.OPENAI_API_KEY) return "OpenAI gpt-4o (direct)";
  if (process.env.XAI_API_KEY) return "xAI grok-3-fast (fallback)";
  return "OpenAI gpt-5.4 (via Gateway)";
}

function getExecutorLabel() {
  if (process.env.ANTHROPIC_API_KEY) return "Anthropic claude-sonnet-4-5 (direct)";
  return "Anthropic claude-sonnet-4.6 (via Gateway)";
}

// ─── Advisor prompt ───────────────────────────────────────────────────────────
function buildAdvisorPrompt(tweets: Tweet[], question: string) {
  const topTweets = tweets.slice(0, 10).map((t) => ({
    text: t.text,
    author: t.author_username,
    likes: t.public_metrics.like_count,
    retweets: t.public_metrics.retweet_count,
    score: t.trend_score ?? 0,
  }));

  return `You are the TrendForge Advisor — a strategic analyst (${getAdvisorLabel()}).
Your job: rapidly scan the live X feed and produce a concise structured brief.
The Executor (Anthropic Claude) will use your brief to generate detailed blueprints.

LIVE X FEED:
${JSON.stringify(topTweets, null, 2)}

PAST WINNING TRENDS:
${JSON.stringify(PAST_TRENDS, null, 2)}

USER QUERY: ${question}

PRODUCE A BRIEF (JSON only, no markdown fences):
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
}`;
}

// ─── Executor prompt ──────────────────────────────────────────────────────────
function buildExecutorPrompt(advisorBrief: string, tweets: Tweet[], question: string) {
  const topTweets = tweets.slice(0, 8).map((t) => ({
    text: t.text,
    score: t.trend_score ?? 0,
  }));

  return `You are the TrendForge Executor — a senior product architect (${getExecutorLabel()}).
The Advisor has already analyzed the live feed and produced the brief below.
Your job: expand that brief into 3 detailed, actionable project blueprints.

ADVISOR BRIEF:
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
      "gatewayTip": "Specific gateway routing/caching tip",
      "buildTime": "35 minutes",
      "monetization": "Specific revenue line",
      "hackathonFit": 9,
      "hackathonJustification": "Why this wins"
    }
  ],
  "advisorInsight": "One sentence from the advisor brief that drove these recommendations.",
  "summary": "Two-sentence executive summary."
}`;
}

// ─── Step 1: Advisor ──────────────────────────────────────────────────────────
async function runAdvisor(tweets: Tweet[], question: string): Promise<string> {
  const { text } = await generateText({
    model: getAdvisorModel(),
    temperature: 0.3,
    prompt: buildAdvisorPrompt(tweets, question),
    ...(process.env.AI_GATEWAY_API_KEY && !process.env.OPENAI_API_KEY && !process.env.XAI_API_KEY
      ? {
          providerOptions: {
            gateway: {
              order: ["openai", "azure-openai"],
              tags: ["role:advisor", "app:trendforge"],
              cacheControl: "max-age=120",
            },
          },
        }
      : {}),
  });
  return text;
}

// ─── Step 2: Executor ─────────────────────────────────────────────────────────
function runExecutor(advisorBrief: string, tweets: Tweet[], question: string) {
  return streamText({
    model: getExecutorModel(),
    temperature: 0.7,
    prompt: buildExecutorPrompt(advisorBrief, tweets, question),
    ...(process.env.AI_GATEWAY_API_KEY && !process.env.ANTHROPIC_API_KEY
      ? {
          providerOptions: {
            gateway: {
              order: ["anthropic", "openai"],
              tags: ["role:executor", "app:trendforge"],
            },
          },
        }
      : {}),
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

  console.log(`[TrendForge] Advisor: ${getAdvisorLabel()}`);
  console.log(`[TrendForge] Executor: ${getExecutorLabel()}`);

  // Step 1 — Advisor (non-streaming analysis)
  const advisorBrief = await runAdvisor(tweets, userQuestion);
  console.log("[TrendForge] Advisor brief ready, handing to executor…");

  // Step 2 — Executor (streams to client)
  const result = runExecutor(advisorBrief, tweets, userQuestion);
  return result.toTextStreamResponse();
}
