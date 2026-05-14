"use client";

import { useState } from "react";
import { useCompletion } from "@ai-sdk/react";
import type { Tweet, AgentResponse, AgentRecommendation } from "@/lib/types";

interface AgentPortalProps {
  tweets: Tweet[];
}

export function AgentPortal({ tweets }: AgentPortalProps) {
  const [question, setQuestion] = useState("");
  const [parsed, setParsed] = useState<AgentResponse | null>(null);
  const [parseError, setParseError] = useState(false);
  const [lastQuestion, setLastQuestion] = useState("");

  const { complete, completion, isLoading } = useCompletion({
    api: "/api/agent",
    streamProtocol: "text",
    onFinish: (_prompt, completion) => {
      try {
        const json = completion
          .replace(/```json\n?/g, "")
          .replace(/```\n?/g, "")
          .trim();
        setParsed(JSON.parse(json));
        setParseError(false);
      } catch {
        setParseError(true);
      }
    },
    onError: () => setParseError(true),
  });

  const handleAsk = () => {
    const q = question.trim();
    if (!q) return;
    setParsed(null);
    setParseError(false);
    setLastQuestion(q);
    complete("", { body: { tweets, question: q } });
  };

  return (
    <section className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#111] p-5 flex flex-col gap-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm font-medium text-white">Agent Portal</h2>
        </div>
        <div className="flex items-center gap-1.5 text-[10px]">
          <span className="flex items-center gap-1 px-1.5 py-0.5 rounded border border-[rgba(0,112,243,0.25)] bg-[rgba(0,112,243,0.06)] text-[#0070f3]">
            <span className="h-1 w-1 rounded-full bg-[#0070f3]" />
            OpenAI Advisor
          </span>
          <span className="text-[#333]">→</span>
          <span className="flex items-center gap-1 px-1.5 py-0.5 rounded border border-[rgba(255,107,0,0.25)] bg-[rgba(255,107,0,0.06)] text-[#ff6b00]">
            <span className="h-1 w-1 rounded-full bg-[#ff6b00]" />
            Anthropic Executor
          </span>
          <span className="text-[#333]">·</span>
          <span className="text-[#444]">Vercel AI Gateway</span>
        </div>
      </div>

      {/* Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !isLoading && handleAsk()}
          placeholder="Ask anything — trends, strategy, what to build…"
          disabled={isLoading}
          className="flex-1 min-w-0 h-9 px-3 rounded-md border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] text-sm text-white placeholder:text-[#555] focus:outline-none focus:border-[rgba(0,112,243,0.5)] focus:bg-[rgba(0,112,243,0.04)] transition-all disabled:opacity-50"
        />
        <button
          onClick={handleAsk}
          disabled={isLoading || !question.trim()}
          className="h-9 px-4 rounded-md bg-white text-black text-sm font-medium hover:bg-[rgba(255,255,255,0.9)] disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2 flex-shrink-0"
        >
          {isLoading ? (
            <>
              <div className="h-3 w-3 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              <span>Running</span>
            </>
          ) : (
            "Ask Agent"
          )}
        </button>
      </div>

      {/* Pipeline status */}
      {isLoading && (
        <div className="rounded-md border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] p-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${completion ? "bg-[#50e3c2]" : "bg-[#0070f3] animate-pulse"}`} />
            <span className="text-xs">
              {completion
                ? <span className="text-[#50e3c2]">Advisor brief ready</span>
                : <span className="text-[#0070f3]">Advisor analyzing: &ldquo;{lastQuestion}&rdquo;</span>
              }
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${completion ? "bg-[#ff6b00] animate-pulse" : "bg-[#333]"}`} />
            <span className="text-xs text-[#888]">
              {completion
                ? <span className="text-[#ff6b00]">Executor generating response…</span>
                : <span className="text-[#555]">Executor waiting…</span>
              }
            </span>
          </div>
          {completion && (
            <div className="mt-1 font-mono text-[10px] text-[#555] max-h-20 overflow-y-auto break-all leading-relaxed">
              {completion.slice(-200)}
              <span className="animate-pulse text-[#0070f3]">▋</span>
            </div>
          )}
        </div>
      )}

      {/* Parse error */}
      {parseError && !isLoading && (
        <div className="rounded-md border border-[rgba(255,0,128,0.2)] bg-[rgba(255,0,128,0.06)] p-3">
          <p className="text-xs text-[#ff0080] mb-2">Could not parse response</p>
          <pre className="text-[10px] text-[#888] overflow-x-auto max-h-32 whitespace-pre-wrap">{completion}</pre>
        </div>
      )}

      {/* Results */}
      {parsed && !isLoading && (
        <div className="flex flex-col gap-4">

          {/* Direct answer */}
          {parsed.questionAnswer && (
            <div className="rounded-md border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.03)] px-4 py-3">
              <p className="text-[10px] text-[#555] uppercase tracking-wider mb-1.5">Answer</p>
              <p className="text-sm text-white leading-relaxed font-medium">{parsed.questionAnswer}</p>
            </div>
          )}

          {/* Advisor callout */}
          {parsed.advisorInsight && (
            <div className="rounded-md border border-[rgba(0,112,243,0.2)] bg-[rgba(0,112,243,0.06)] px-3 py-2.5">
              <p className="text-[10px] text-[#0070f3] font-medium mb-1">OpenAI Advisor</p>
              <p className="text-xs text-[rgba(255,255,255,0.6)] leading-relaxed">{parsed.advisorInsight}</p>
            </div>
          )}

          {/* Key insights */}
          {parsed.keyInsights?.length > 0 && (
            <div>
              <p className="text-[10px] font-medium text-[#555] uppercase tracking-wider mb-2">Key signals from feed</p>
              <div className="flex flex-wrap gap-1.5">
                {parsed.keyInsights.map((insight, i) => (
                  <span
                    key={i}
                    className="text-xs px-2 py-0.5 rounded-full border border-[rgba(80,227,194,0.2)] bg-[rgba(80,227,194,0.05)] text-[#50e3c2]"
                  >
                    {insight}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Executor summary */}
          <div className="border-l-2 border-[#ff6b00] pl-3">
            <p className="text-[10px] text-[#ff6b00] font-medium mb-1">Anthropic Executor</p>
            <p className="text-sm text-[rgba(255,255,255,0.8)] leading-relaxed">{parsed.summary}</p>
          </div>

          {/* Divider */}
          <div className="border-t border-[rgba(255,255,255,0.06)]" />

          {/* Recommendations */}
          <div>
            <p className="text-[10px] font-medium text-[#555] uppercase tracking-wider mb-3">
              Recommendations
            </p>
            <div className="flex flex-col gap-3">
              {parsed.recommendations?.map((rec, i) => (
                <RecommendationCard key={i} rec={rec} index={i} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!parsed && !isLoading && !parseError && (
        <div className="text-center py-8 flex flex-col gap-2">
          <p className="text-xs text-[#444]">Ask anything about the live X feed</p>
          <div className="flex flex-wrap justify-center gap-1.5 mt-1">
            {[
              "How do I go viral in 3 hours?",
              "What should I build today?",
              "What's about to trend?",
              "Best monetization strategy?",
            ].map((hint) => (
              <button
                key={hint}
                onClick={() => { setQuestion(hint); }}
                className="text-[10px] px-2 py-1 rounded border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] text-[#555] hover:text-[#888] hover:border-[rgba(255,255,255,0.1)] transition-colors"
              >
                {hint}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function RecommendationCard({ rec, index }: { rec: AgentRecommendation; index: number }) {
  const [open, setOpen] = useState(index === 0);

  return (
    <div className="rounded-md border border-[rgba(255,255,255,0.08)] bg-[#161616] overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-[rgba(255,255,255,0.03)] transition-colors text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] font-mono text-[#555] flex-shrink-0">0{index + 1}</span>
          <span className="text-sm font-medium text-white truncate">{rec.name}</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
          <span className="text-[10px] px-1.5 py-0.5 rounded border border-[rgba(80,227,194,0.25)] bg-[rgba(80,227,194,0.06)] text-[#50e3c2]">
            {rec.relevanceScore}/10
          </span>
          <svg
            className={`h-3.5 w-3.5 text-[#555] transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="px-4 pb-4 flex flex-col gap-3 border-t border-[rgba(255,255,255,0.06)]">
          <p className="text-xs text-[#888] pt-3 leading-relaxed">{rec.description}</p>

          {/* Tools / tactics / stack */}
          {rec.tools?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {rec.tools.map((t) => (
                <span
                  key={t}
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                    t.toLowerCase().includes("vercel")
                      ? "border border-[rgba(0,112,243,0.3)] bg-[rgba(0,112,243,0.08)] text-[#0070f3]"
                      : "border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] text-[#888]"
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {/* Key tip */}
          <div className="rounded border border-[rgba(0,112,243,0.2)] bg-[rgba(0,112,243,0.06)] px-3 py-2">
            <p className="text-[10px] text-[#0070f3] font-medium mb-0.5">Key tip</p>
            <p className="text-xs text-[rgba(255,255,255,0.6)]">{rec.keyTip}</p>
          </div>

          {/* Meta */}
          <div className="flex gap-4 text-xs text-[#555]">
            <span>⏱ {rec.effort}</span>
            <span className="text-[#333]">·</span>
            <span>↑ {rec.impact}</span>
          </div>

          {rec.relevanceJustification && (
            <p className="text-[10px] text-[#444] italic">{rec.relevanceJustification}</p>
          )}
        </div>
      )}
    </div>
  );
}
