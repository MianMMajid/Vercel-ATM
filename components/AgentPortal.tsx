"use client";

import { useState } from "react";
import { useCompletion } from "@ai-sdk/react";
import type { Tweet, AgentResponse } from "@/lib/types";

interface AgentPortalProps {
  tweets: Tweet[];
}

export function AgentPortal({ tweets }: AgentPortalProps) {
  const [question, setQuestion] = useState("");
  const [parsed, setParsed] = useState<AgentResponse | null>(null);
  const [parseError, setParseError] = useState(false);

  const { complete, completion, isLoading } = useCompletion({
    api: "/api/agent",
    streamProtocol: "text",
    onFinish: (_prompt, completion) => {
      try {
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
    complete("", { body: { tweets, question: q } });
  };

  return (
    <section className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#111] p-5 flex flex-col gap-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-sm font-medium text-white">Agent Portal</h2>
        </div>
        {/* Pipeline */}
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
          placeholder="Ask about trends, predict winners…"
          disabled={isLoading}
          className="flex-1 min-w-0 h-9 px-3 rounded-md border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.04)] text-sm text-white placeholder:text-[#555] focus:outline-none focus:border-[rgba(0,112,243,0.5)] focus:bg-[rgba(0,112,243,0.04)] transition-all disabled:opacity-50"
        />
        <button
          onClick={handleAsk}
          disabled={isLoading}
          className="h-9 px-4 rounded-md bg-white text-black text-sm font-medium hover:bg-[rgba(255,255,255,0.9)] disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2 flex-shrink-0"
        >
          {isLoading ? (
            <>
              <div className="h-3 w-3 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              <span>Running</span>
            </>
          ) : (
            "Run Agent"
          )}
        </button>
      </div>

      {/* Pipeline status while loading */}
      {isLoading && (
        <div className="rounded-md border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] p-3 flex flex-col gap-2">
          {/* Advisor step */}
          <div className="flex items-center gap-2">
            <div className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${completion ? "bg-[#50e3c2]" : "bg-[#0070f3] animate-pulse"}`} />
            <span className="text-xs text-[#888]">
              {completion
                ? <span className="text-[#50e3c2]">Advisor (OpenAI) brief ready</span>
                : <span className="text-[#0070f3]">Advisor (OpenAI) analyzing live feed…</span>
              }
            </span>
          </div>
          {/* Executor step */}
          <div className="flex items-center gap-2">
            <div className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${completion ? "bg-[#ff6b00] animate-pulse" : "bg-[#333]"}`} />
            <span className="text-xs text-[#888]">
              {completion
                ? <span className="text-[#ff6b00]">Executor (Anthropic) streaming blueprints…</span>
                : <span className="text-[#555]">Executor (Anthropic) waiting…</span>
              }
            </span>
          </div>
          {/* Stream preview */}
          {completion && (
            <div className="mt-1 font-mono text-[10px] text-[#555] max-h-24 overflow-y-auto break-all leading-relaxed">
              {completion.slice(-300)}
              <span className="animate-pulse text-[#0070f3]">▋</span>
            </div>
          )}
        </div>
      )}

      {/* Parse error */}
      {parseError && !isLoading && (
        <div className="rounded-md border border-[rgba(255,0,128,0.2)] bg-[rgba(255,0,128,0.06)] p-3">
          <p className="text-xs text-[#ff0080] mb-2">Unexpected response format</p>
          <pre className="text-[10px] text-[#888] overflow-x-auto max-h-32">{completion}</pre>
        </div>
      )}

      {/* Results */}
      {parsed && !isLoading && (
        <div className="flex flex-col gap-4">

          {/* Advisor callout */}
          {parsed.advisorInsight && (
            <div className="rounded-md border border-[rgba(0,112,243,0.2)] bg-[rgba(0,112,243,0.06)] px-3 py-2.5">
              <p className="text-[10px] text-[#0070f3] font-medium mb-1">OpenAI Advisor insight</p>
              <p className="text-xs text-[rgba(255,255,255,0.7)] leading-relaxed">{parsed.advisorInsight}</p>
            </div>
          )}

          {/* Executor summary */}
          <div className="border-l-2 border-[#ff6b00] pl-3">
            <p className="text-[10px] text-[#ff6b00] font-medium mb-1">Anthropic Executor summary</p>
            <p className="text-sm text-[rgba(255,255,255,0.8)] leading-relaxed">{parsed.summary}</p>
          </div>

          {/* Predicted trends */}
          <div>
            <p className="text-[10px] font-medium text-[#555] uppercase tracking-wider mb-2">Predicted to trend (48h)</p>
            <div className="flex flex-wrap gap-1.5">
              {parsed.predictedTrends.map((t) => (
                <span
                  key={t}
                  className="text-xs px-2 py-0.5 rounded-full border border-[rgba(80,227,194,0.25)] bg-[rgba(80,227,194,0.06)] text-[#50e3c2]"
                >
                  ↑ {t}
                </span>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-[rgba(255,255,255,0.06)]" />

          {/* Blueprints */}
          <div>
            <p className="text-[10px] font-medium text-[#555] uppercase tracking-wider mb-3">Project Blueprints</p>
            <div className="flex flex-col gap-3">
              {parsed.blueprints.map((bp, i) => (
                <Blueprint key={i} bp={bp} index={i} />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!parsed && !isLoading && !parseError && (
        <div className="text-center py-8">
          <p className="text-xs text-[#444] mb-1">OpenAI analyzes → Anthropic generates</p>
          <p className="text-xs text-[#333]">Ask about trends, predict winners, or request blueprints.</p>
        </div>
      )}
    </section>
  );
}

function Blueprint({ bp, index }: { bp: AgentResponse["blueprints"][0]; index: number }) {
  const [open, setOpen] = useState(index === 0);

  return (
    <div className="rounded-md border border-[rgba(255,255,255,0.08)] bg-[#161616] overflow-hidden">
      {/* Collapse toggle */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-[rgba(255,255,255,0.03)] transition-colors text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] font-mono text-[#555] flex-shrink-0">0{index + 1}</span>
          <span className="text-sm font-medium text-white truncate">{bp.name}</span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
          <span className="text-[10px] px-1.5 py-0.5 rounded border border-[rgba(80,227,194,0.25)] bg-[rgba(80,227,194,0.06)] text-[#50e3c2]">
            {bp.hackathonFit}/10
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
          <p className="text-xs text-[#888] pt-3 leading-relaxed">{bp.description}</p>

          {/* Tech stack */}
          <div className="flex flex-wrap gap-1">
            {bp.techStack.map((t) => (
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

          {/* Gateway tip */}
          <div className="rounded border border-[rgba(0,112,243,0.2)] bg-[rgba(0,112,243,0.06)] px-3 py-2">
            <p className="text-[10px] text-[#0070f3] font-medium mb-0.5">Gateway tip</p>
            <p className="text-xs text-[rgba(255,255,255,0.6)]">{bp.gatewayTip}</p>
          </div>

          {/* Meta row */}
          <div className="flex gap-4 text-xs text-[#555]">
            <span>⏱ {bp.buildTime}</span>
            <span className="text-[#444]">·</span>
            <span>💰 {bp.monetization}</span>
          </div>

          {bp.hackathonJustification && (
            <p className="text-[10px] text-[#555] italic">{bp.hackathonJustification}</p>
          )}
        </div>
      )}
    </div>
  );
}
