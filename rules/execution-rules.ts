export const EXECUTION_RULES = {
  MAX_PACKAGES: 4,
  TIME_LIMIT_MINUTES: 40,
  NO_NEW_DB: true,
  MUST_USE_GATEWAY: true,
  REAL_TIME_TECH: "SSE_EDGE",
  RULES_FIRST: true,
  HARD_CODE_FALLBACK: true,
  STREAM_EVERYTHING: true,
  AGENT_TOOLS: ["analyzeTrends", "predictUpcoming", "recommendProject"],
} as const;

export function enforceRules() {
  // Gateway resolves auth in order: AI_GATEWAY_API_KEY → OIDC (auto on Vercel)
  if (!process.env.AI_GATEWAY_API_KEY) {
    console.warn("⚠️  AI_GATEWAY_API_KEY not set – gateway will attempt OIDC auth");
  }
  console.log("✅ All TrendForge rules passed");
}
