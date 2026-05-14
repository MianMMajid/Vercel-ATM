export interface Tweet {
  id: string;
  text: string;
  author_name: string;
  author_username: string;
  created_at: string;
  public_metrics: {
    like_count: number;
    retweet_count: number;
    reply_count: number;
    impression_count: number;
  };
  trend_score?: number;
}

export interface TrendSignal {
  topic: string;
  score: number;
  momentum: "rising" | "steady" | "falling";
  tweetCount: number;
}

export interface AgentBlueprint {
  name: string;
  description: string;
  techStack: string[];
  gatewayTip: string;
  buildTime: string;
  hackathonFit: number;
  hackathonJustification?: string;
  monetization: string;
}

export interface AgentResponse {
  predictedTrends: string[];
  trendRationale?: string[];
  blueprints: AgentBlueprint[];
  advisorInsight?: string;
  summary: string;
}
