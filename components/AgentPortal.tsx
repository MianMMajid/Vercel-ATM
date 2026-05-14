"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCompletion } from "@ai-sdk/react";
import type { Tweet, AgentResponse } from "@/lib/types";

interface AgentPortalProps {
  tweets: Tweet[];
}

export function AgentPortal({ tweets }: AgentPortalProps) {
  const [question, setQuestion] = useState("");
  const [parsed, setParsed] = useState<AgentResponse | null>(null);
  const [parseError, setParseError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { complete, completion, isLoading } = useCompletion({
    api: "/api/agent",
    streamProtocol: "text",
    onFinish: (_prompt, completion) => {
      try {
        // Strip any markdown code fences if model added them
        const json = completion.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        setParsed(JSON.parse(json));
        setParseError(false);
      } catch {
        setParseError(true);
      }
    },
    onError: () => setParseError(true),
  });

  const handleAsk = () => {
    const q = question.trim() || "Analyze trends and recommend 3 project blueprints.";
    setParsed(null);
    setParseError(false);
    complete("", {
      body: { tweets, question: q },
    });
  };

  return (
    <Card className="bg-zinc-900 border-zinc-800">
      <CardHeader className="pb-3">
        <CardTitle className="text-white text-base flex items-center gap-2">
          <span className="text-violet-400">⬡</span> Agent Portal
        </CardTitle>
        <div className="flex items-center gap-2 mt-1">
          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-[10px]">
            Advisor · OpenAI
          </Badge>
          <span className="text-zinc-600 text-xs">→</span>
          <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-[10px]">
            Executor · Anthropic
          </Badge>
          <span className="text-zinc-600 text-xs">via</span>
          <Badge className="bg-violet-500/20 text-violet-400 border-violet-500/30 text-[10px]">
            Vercel AI Gateway
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {/* Input */}
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAsk()}
            placeholder="Ask the agent anything about trends…"
            className="flex-1 bg-zinc-800 border border-zinc-700 rounded-md px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
          />
          <Button
            onClick={handleAsk}
            disabled={isLoading}
            className="bg-violet-600 hover:bg-violet-500 text-white font-medium px-4"
          >
            {isLoading ? (
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 bg-white rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="h-1.5 w-1.5 bg-white rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 bg-white rounded-full animate-bounce [animation-delay:300ms]" />
              </span>
            ) : (
              "Run Agent"
            )}
          </Button>
        </div>

        {/* Pipeline status while loading */}
        {isLoading && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className={`h-1.5 w-1.5 rounded-full ${completion ? "bg-blue-400" : "bg-blue-400 animate-pulse"}`} />
              <span className={completion ? "text-blue-400" : "text-blue-400 animate-pulse"}>
                {completion ? "✓ Advisor (OpenAI) brief ready" : "Advisor (OpenAI) analyzing feed…"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className={`h-1.5 w-1.5 rounded-full ${completion ? "bg-orange-400 animate-pulse" : "bg-zinc-600"}`} />
              <span className={completion ? "text-orange-400" : "text-zinc-600"}>
                {completion ? "Executor (Anthropic) generating blueprints…" : "Executor (Anthropic) waiting…"}
              </span>
            </div>
            {completion && (
              <div className="bg-zinc-800 rounded-md p-3 text-xs text-zinc-400 font-mono max-h-32 overflow-y-auto">
                {completion}
                <span className="animate-pulse">▋</span>
              </div>
            )}
          </div>
        )}

        {/* Parse error */}
        {parseError && !isLoading && (
          <div className="text-red-400 text-sm bg-red-500/10 rounded-md p-3">
            Agent returned unexpected format. Raw output:
            <pre className="mt-2 text-xs overflow-x-auto">{completion}</pre>
          </div>
        )}

        {/* Parsed results */}
        {parsed && !isLoading && (
          <div className="flex flex-col gap-4">
            {/* Advisor insight callout */}
            {parsed.advisorInsight && (
              <div className="flex items-start gap-2 bg-blue-500/10 border border-blue-500/20 rounded-md p-3">
                <span className="text-blue-400 text-xs font-medium shrink-0">OpenAI Advisor</span>
                <p className="text-xs text-blue-300">{parsed.advisorInsight}</p>
              </div>
            )}

            {/* Executor summary */}
            <p className="text-sm text-zinc-300 border-l-2 border-orange-500 pl-3">
              {parsed.summary}
            </p>

            {/* Predicted Trends */}
            <div>
              <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">
                Predicted to trend (48h)
              </p>
              <div className="flex flex-wrap gap-2">
                {parsed.predictedTrends.map((t) => (
                  <Badge
                    key={t}
                    className="bg-blue-500/20 text-blue-400 border-blue-500/30"
                  >
                    ↑ {t}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Blueprints */}
            <div className="flex flex-col gap-3">
              <p className="text-xs text-zinc-500 uppercase tracking-wider">
                Project Blueprints
              </p>
              {parsed.blueprints.map((bp, i) => (
                <div
                  key={i}
                  className="bg-zinc-800 rounded-lg p-4 border border-zinc-700 flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">{bp.name}</span>
                    <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">
                      {bp.hackathonFit}/10 fit
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-400">{bp.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {bp.techStack.map((t) => (
                      <span
                        key={t}
                        className="text-[10px] bg-zinc-700 text-zinc-300 px-1.5 py-0.5 rounded"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="text-xs text-violet-400 bg-violet-500/10 rounded px-2 py-1">
                    ⚡ Gateway tip: {bp.gatewayTip}
                  </div>
                  <div className="flex gap-4 text-xs text-zinc-500">
                    <span>⏱ {bp.buildTime}</span>
                    <span>💰 {bp.monetization}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!parsed && !isLoading && !parseError && (
          <div className="text-center py-6 text-zinc-600 text-sm">
            Ask the agent to analyze trends, predict winners, or generate blueprints.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
