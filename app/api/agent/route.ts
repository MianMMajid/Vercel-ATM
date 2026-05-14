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

  return `You are the TrendForge Advisor (${getAdvisorLabel()}) — a strategic analyst with deep expertise in tech, AI, social media, startups, and growth.

You have access to a live X (Twitter) feed. Analyze it through the lens of the user's specific question.
The Executor (Anthropic Claude) will use your brief to produce tailored recommendations.

LIVE X FEED (ranked by engagement):
${JSON.stringify(topTweets, null, 2)}

PAST TRENDS FOR CONTEXT:
${JSON.stringify(PAST_TRENDS, null, 2)}

USER QUESTION: "${question}"

Analyze the feed specifically to answer this question. Extract signals, patterns, and evidence that are directly relevant.
Do NOT default to hackathon advice unless the question is about hackathons.

PRODUCE A BRIEF (strict JSON, no markdown fences):
{
  "questionIntent": "one sentence describing what the user actually wants",
  "topSignals": [
    { "topic": "string", "strength": "high|medium|low", "evidence": "why this is relevant to the question" }
  ],
  "keyInsights": ["insight directly relevant to the question", "insight2", "insight3"],
  "recommendedAngles": [
    { "angle": "specific approach to answering the question", "rationale": "why this works" }
  ],
  "advisorSummary": "Two-sentence strategic answer to the question based on the feed signals."
}`;
}

// ─── Executor prompt ──────────────────────────────────────────────────────────
function buildExecutorPrompt(advisorBrief: string, tweets: Tweet[], question: string) {
  const topTweets = tweets.slice(0, 8).map((t) => ({
    text: t.text,
    score: t.trend_score ?? 0,
  }));

  return `You are the TrendForge Executor (${getExecutorLabel()}) — an expert analyst, strategist, and builder.
The Advisor has analyzed the live X feed and produced a brief. Your job: directly answer the user's question with 3 specific, actionable recommendations.

ADVISOR BRIEF:
${advisorBrief}

LIVE FEED CONTEXT:
${JSON.stringify(topTweets, null, 2)}

USER QUESTION: "${question}"

INSTRUCTIONS:
- Answer the EXACT question asked. Not a generic response — a direct, specific answer.
- If they ask about going viral → give viral growth strategies grounded in the live feed.
- If they ask what to build → give project blueprints.
- If they ask about trends → give trend analysis and predictions.
- If they ask for advice → give concrete, actionable advice steps.
- If they ask about money/monetization → give specific revenue strategies.
- Each recommendation must be grounded in evidence from the live feed or advisor brief.
- The "tools" field is flexible: use tech stacks for builds, platforms for growth, steps for strategy, etc.
- The "keyTip" must be the single most actionable specific insight for that recommendation.
- "effort" = realistic time/effort to implement (e.g. "2 hours", "1 week", "30 mins").
- "impact" = concrete expected outcome (not vague — e.g. "500-2000 impressions in 24h").
- "relevanceScore" = 1-10, how well this recommendation answers the question.

OUTPUT VALID JSON ONLY. No markdown fences. No text before or after the JSON object.

{
  "questionAnswer": "One direct sentence answering the user's question",
  "keyInsights": ["insight1 from feed relevant to the question", "insight2", "insight3"],
  "insightRationale": ["why1", "why2", "why3"],
  "recommendations": [
    {
      "name": "Recommendation name",
      "description": "What this is and why it answers the question",
      "tools": ["specific tool, platform, tactic, or tech — whatever fits the question"],
      "keyTip": "The single most specific, actionable tip for this recommendation",
      "effort": "Realistic time/effort to implement",
      "impact": "Concrete expected outcome",
      "relevanceScore": 9,
      "relevanceJustification": "Why this specifically answers the question"
    }
  ],
  "advisorInsight": "The key signal from the advisor brief that shaped these recommendations.",
  "summary": "Two-sentence direct answer to the question."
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
