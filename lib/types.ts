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

export interface AgentRecommendation {
  name: string;
  description: string;
  tools: string[];
  keyTip: string;
  effort: string;
  impact: string;
  relevanceScore: number;
  relevanceJustification?: string;
}

export interface AgentResponse {
  questionAnswer?: string;
  keyInsights: string[];
  insightRationale?: string[];
  recommendations: AgentRecommendation[];
  advisorInsight?: string;
  summary: string;
}
