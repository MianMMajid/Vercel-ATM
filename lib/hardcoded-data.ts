import type { Tweet } from "@/lib/types";

// Fresh X data – May 2026 hackathon/AI-agent chatter
export const HARDCODED_TWEETS: Tweet[] = [
  {
    id: "1",
    text: "Day 1 at lablab.ai AI Olympics Hackathon – building a CareerAI agent with CrewAI + Vercel AI Gateway. Sub-300ms LLM calls are insane 🔥 #AIAgent #Hackathon",
    author_name: "Alex Rivera",
    author_username: "alexbuilds",
    created_at: new Date(Date.now() - 1_800_000).toISOString(),
    public_metrics: { like_count: 312, retweet_count: 87, reply_count: 45, impression_count: 14200 },
  },
  {
    id: "2",
    text: "BankrBot Hackathon results are in – $DELU and $GITLAWB took the top spots. Crypto + autonomous AI agents is the new meta. Nobody saw this coming",
    author_name: "CryptoAgentDev",
    author_username: "cryptoagentdev",
    created_at: new Date(Date.now() - 2_400_000).toISOString(),
    public_metrics: { like_count: 891, retweet_count: 234, reply_count: 112, impression_count: 38900 },
  },
  {
    id: "3",
    text: "AURA API Hackathon is live – best AI agent integration wins. Web3 + LLM orchestration is the hottest combo right now. Using MCP + Vercel Gateway for routing",
    author_name: "AuraDevs",
    author_username: "auradevs",
    created_at: new Date(Date.now() - 3_000_000).toISOString(),
    public_metrics: { like_count: 445, retweet_count: 156, reply_count: 78, impression_count: 22100 },
  },
  {
    id: "4",
    text: "DevOps × AI Agent Hackathon in Japan – 200万円 prize pool. Team using LangGraph + autonomous deployment agents. zkTLS for secure agent comms is underrated",
    author_name: "TokyoHackers",
    author_username: "tokyohackers",
    created_at: new Date(Date.now() - 900_000).toISOString(),
    public_metrics: { like_count: 567, retweet_count: 189, reply_count: 93, impression_count: 27600 },
  },
  {
    id: "5",
    text: "Oraclecharli3 Hackathon – TypeScript SDK for AI agents on-chain is genuinely impressive. On-chain price feeds + LLM reasoning = oracle agents are about to pop",
    author_name: "ChainAgent",
    author_username: "chainagent",
    created_at: new Date(Date.now() - 600_000).toISOString(),
    public_metrics: { like_count: 723, retweet_count: 267, reply_count: 134, impression_count: 31400 },
  },
  {
    id: "6",
    text: "Shipped: autonomous CV/interview agent that cold-applies to 50 jobs in parallel. Built with CrewAI + Groq inference + Vercel AI Gateway caching. 0 to job in 20min",
    author_name: "AutoJobber",
    author_username: "autojobber",
    created_at: new Date(Date.now() - 4_200_000).toISOString(),
    public_metrics: { like_count: 2341, retweet_count: 891, reply_count: 445, impression_count: 98700 },
  },
  {
    id: "7",
    text: "Vercel AI Gateway is actually insane for hackathons – built-in model routing, zero cold starts, streaming out of the box. Why are people still DIYing LLM infra??",
    author_name: "ShipFast",
    author_username: "shipfast_dev",
    created_at: new Date(Date.now() - 300_000).toISOString(),
    public_metrics: { like_count: 1876, retweet_count: 654, reply_count: 312, impression_count: 76500 },
  },
  {
    id: "8",
    text: "AI security agents are the next frontier. zkTLS + LLM = agents that can prove they did what they said. Working on this for the AURA hackathon. #AIAgent #security",
    author_name: "ZKSecure",
    author_username: "zksecure",
    created_at: new Date(Date.now() - 1_200_000).toISOString(),
    public_metrics: { like_count: 934, retweet_count: 312, reply_count: 156, impression_count: 43200 },
  },
  {
    id: "9",
    text: "Real-time oracle agent dashboard: X sentiment → on-chain price feeds. Vercel Gateway for Grok-3 + fallback to Groq LLaMA. Built in 38 minutes. Demo dropping soon",
    author_name: "OracleBuilder",
    author_username: "oraclebuilder",
    created_at: new Date(Date.now() - 450_000).toISOString(),
    public_metrics: { like_count: 1123, retweet_count: 423, reply_count: 201, impression_count: 51800 },
  },
  {
    id: "10",
    text: "Hackathon prediction: AI agent + Web3 infra wins every judging panel in Q2 2026. The combo is unstoppable. #Grok3 #LangGraph #Vercel #AgentAI",
    author_name: "HackathonOracle",
    author_username: "hackathonoracle",
    created_at: new Date(Date.now() - 150_000).toISOString(),
    public_metrics: { like_count: 2789, retweet_count: 1102, reply_count: 567, impression_count: 124000 },
  },
];

export const PAST_TRENDS = [
  { topic: "AI agents + Web3", peakDate: "2026-04-20", winner: true },
  { topic: "Autonomous CV/job agents", peakDate: "2026-04-28", winner: true },
  { topic: "LLM + zkTLS security", peakDate: "2026-05-01", winner: false },
  { topic: "On-chain oracle agents", peakDate: "2026-05-07", winner: true },
  { topic: "DevOps AI automation", peakDate: "2026-05-10", winner: false },
];
