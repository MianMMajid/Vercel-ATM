"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useCompletion } from "@ai-sdk/react";
import { useLiveFeed } from "@/lib/use-live-feed";
import type { AgentResponse, AgentRecommendation } from "@/lib/types";

// ── Types ──────────────────────────────────────────────────────────────────────
interface HistoryEntry {
  id: string;
  question: string;
  response: AgentResponse;
  timestamp: Date;
}

// ── Quick prompts ──────────────────────────────────────────────────────────────
const QUICK_PROMPTS = [
  "How do I go viral on X in the next 3 hours?",
  "What should I build to win a hackathon this week?",
  "What's about to trend in AI in the next 48h?",
  "Best monetization strategy based on the current feed?",
  "What does the feed say about Vercel AI Gateway adoption?",
  "Which crypto + AI combo is hottest right now?",
];

export default function AgentDashboard() {
  const { tweets, signals, isConnected } = useLiveFeed();

  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingQuestion, setPendingQuestion] = useState("");
  const [parseError, setParseError] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const activeEntry = history.find((h) => h.id === activeId) ?? null;

  const { complete, completion, isLoading } = useCompletion({
    api: "/api/agent",
    streamProtocol: "text",
    onFinish: (_prompt, completion) => {
      try {
        const json = completion.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        const parsed: AgentResponse = JSON.parse(json);
        const entry: HistoryEntry = {
          id: Date.now().toString(),
          question: pendingQuestion,
          response: parsed,
          timestamp: new Date(),
        };
        setHistory((prev) => [entry, ...prev]);
        setActiveId(entry.id);
        setParseError(false);
      } catch {
        setParseError(true);
      }
    },
    onError: () => setParseError(true),
  });

  const handleAsk = (q?: string) => {
    const text = (q ?? question).trim();
    if (!text || isLoading) return;
    setPendingQuestion(text);
    setQuestion("");
    setActiveId(null);
    setParseError(false);
    complete("", { body: { tweets, question: text } });
    inputRef.current?.blur();
  };

  return (
    <div className="min-h-screen bg-[#000] flex flex-col">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-[rgba(255,255,255,0.08)] bg-[rgba(0,0,0,0.85)] backdrop-blur-md">
        <div className="mx-auto max-w-[1400px] px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <svg className="h-4 w-4 text-white mr-2" viewBox="0 0 76 65" fill="currentColor">
              <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
            </svg>
            <Link href="/" className="text-sm text-[#555] hover:text-[#888] transition-colors px-2 py-1 rounded hover:bg-[rgba(255,255,255,0.04)]">
              Dashboard
            </Link>
            <span className="text-[#333]">/</span>
            <span className="text-sm text-white px-2 py-1">Agent Portal</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 text-[10px]">
              <span className="flex items-center gap-1 px-2 py-1 rounded border border-[rgba(0,112,243,0.25)] bg-[rgba(0,112,243,0.06)] text-[#0070f3]">
                <span className="h-1 w-1 rounded-full bg-[#0070f3]" />
                OpenAI Advisor
              </span>
              <span className="text-[#333]">→</span>
              <span className="flex items-center gap-1 px-2 py-1 rounded border border-[rgba(255,107,0,0.25)] bg-[rgba(255,107,0,0.06)] text-[#ff6b00]">
                <span className="h-1 w-1 rounded-full bg-[#ff6b00]" />
                Anthropic Executor
              </span>
              <span className="text-[#333]">·</span>
              <span className="text-[#444]">Vercel AI Gateway</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${isConnected ? "bg-[#50e3c2] animate-pulse" : "bg-[#555]"}`} />
              <span className="text-xs text-[#555]">{isConnected ? "Live feed" : "Connecting…"}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 mx-auto w-full max-w-[1400px]">

        {/* ── Left sidebar: history + signals ──────────────────────────── */}
        <aside className="hidden lg:flex flex-col w-[260px] flex-shrink-0 border-r border-[rgba(255,255,255,0.08)] px-4 py-5 gap-5">

          {/* Conversation history */}
          <div>
            <p className="text-[10px] font-medium text-[#555] uppercase tracking-wider mb-3">History</p>
            {history.length === 0 ? (
              <p className="text-xs text-[#333]">No queries yet</p>
            ) : (
              <div className="flex flex-col gap-1">
                {history.map((entry) => (
                  <button
                    key={entry.id}
                    onClick={() => setActiveId(entry.id)}
                    className={`text-left px-3 py-2 rounded-md text-xs transition-colors truncate ${
                      activeId === entry.id
                        ? "bg-[rgba(255,255,255,0.08)] text-white"
                        : "text-[#666] hover:text-[#999] hover:bg-[rgba(255,255,255,0.04)]"
                    }`}
                  >
                    {entry.question}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Trend signals */}
          {signals.length > 0 && (
            <div>
              <p className="text-[10px] font-medium text-[#555] uppercase tracking-wider mb-3">Live Signals</p>
              <div className="flex flex-col gap-2">
                {signals.slice(0, 6).map((s) => {
                  const color = s.momentum === "rising" ? "#50e3c2" : s.momentum === "steady" ? "#0070f3" : "#555";
                  return (
                    <div key={s.topic} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: color }} />
                        <span className="text-xs text-[#888] capitalize truncate">{s.topic}</span>
                      </div>
                      <span className="text-[10px] font-mono text-[#555] flex-shrink-0">{s.tweetCount}t</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </aside>

        {/* ── Main content ─────────────────────────────────────────────── */}
        <main className="flex-1 flex flex-col min-w-0 px-6 py-6 gap-6">

          {/* ── Input area ─────────────────────────────────────────────── */}
          <div className="rounded-xl border border-[rgba(255,255,255,0.1)] bg-[#111] p-5">
            <div className="flex flex-col gap-3">
              <textarea
                ref={inputRef}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleAsk();
                  }
                }}
                placeholder="Ask anything — trends, viral growth, what to build, strategy, monetization…"
                disabled={isLoading}
                rows={2}
                className="w-full bg-transparent text-white text-sm placeholder:text-[#444] focus:outline-none resize-none disabled:opacity-50 leading-relaxed"
              />
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.slice(0, 3).map((p) => (
                    <button
                      key={p}
                      onClick={() => handleAsk(p)}
                      disabled={isLoading}
                      className="text-[10px] px-2 py-1 rounded border border-[rgba(255,255,255,0.06)] bg-transparent text-[#555] hover:text-[#888] hover:border-[rgba(255,255,255,0.12)] transition-colors disabled:opacity-30"
                    >
                      {p.length > 32 ? p.slice(0, 32) + "…" : p}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => handleAsk()}
                  disabled={isLoading || !question.trim()}
                  className="h-9 px-5 rounded-md bg-white text-black text-sm font-medium hover:bg-[rgba(255,255,255,0.9)] disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-2 flex-shrink-0"
                >
                  {isLoading ? (
                    <>
                      <div className="h-3 w-3 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                      Running
                    </>
                  ) : (
                    <>
                      <span>Ask Agent</span>
                      <kbd className="text-[10px] opacity-50">↵</kbd>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* ── Pipeline status ─────────────────────────────────────────── */}
          {isLoading && (
            <div className="rounded-lg border border-[rgba(255,255,255,0.06)] bg-[#0a0a0a] px-5 py-4">
              <div className="flex items-center gap-6 mb-3">
                {/* Step 1 */}
                <div className="flex items-center gap-2">
                  <div className={`h-6 w-6 rounded-full border flex items-center justify-center flex-shrink-0 ${completion ? "border-[#50e3c2] bg-[rgba(80,227,194,0.1)]" : "border-[#0070f3] bg-[rgba(0,112,243,0.1)]"}`}>
                    {completion
                      ? <svg className="h-3 w-3 text-[#50e3c2]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                      : <div className="h-2 w-2 rounded-full bg-[#0070f3] animate-pulse" />
                    }
                  </div>
                  <div>
                    <p className="text-[10px] text-[#555] leading-none mb-0.5">Step 1</p>
                    <p className={`text-xs font-medium leading-none ${completion ? "text-[#50e3c2]" : "text-[#0070f3]"}`}>
                      {completion ? "Advisor complete" : "OpenAI Advisor analyzing…"}
                    </p>
                  </div>
                </div>

                <div className="flex-1 h-px bg-[rgba(255,255,255,0.06)]" />

                {/* Step 2 */}
                <div className="flex items-center gap-2">
                  <div className={`h-6 w-6 rounded-full border flex items-center justify-center flex-shrink-0 ${completion ? "border-[#ff6b00] bg-[rgba(255,107,0,0.1)]" : "border-[#333] bg-transparent"}`}>
                    {completion
                      ? <div className="h-2 w-2 rounded-full bg-[#ff6b00] animate-pulse" />
                      : <div className="h-2 w-2 rounded-full bg-[#333]" />
                    }
                  </div>
                  <div>
                    <p className="text-[10px] text-[#555] leading-none mb-0.5">Step 2</p>
                    <p className={`text-xs font-medium leading-none ${completion ? "text-[#ff6b00]" : "text-[#444]"}`}>
                      {completion ? "Anthropic Executor streaming…" : "Waiting for brief…"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Query label */}
              <p className="text-xs text-[#444] italic truncate">
                &ldquo;{pendingQuestion}&rdquo;
              </p>

              {/* Stream preview */}
              {completion && (
                <div className="mt-3 font-mono text-[10px] text-[#444] max-h-16 overflow-hidden leading-relaxed">
                  {completion.slice(-300)}
                  <span className="text-[#0070f3] animate-pulse">▋</span>
                </div>
              )}
            </div>
          )}

          {/* ── Parse error ──────────────────────────────────────────────── */}
          {parseError && !isLoading && (
            <div className="rounded-lg border border-[rgba(255,0,128,0.2)] bg-[rgba(255,0,128,0.04)] px-5 py-4">
              <p className="text-sm text-[#ff0080] mb-2 font-medium">Response parse error</p>
              <pre className="text-[10px] text-[#888] overflow-x-auto max-h-40 whitespace-pre-wrap">{completion}</pre>
            </div>
          )}

          {/* ── Results ─────────────────────────────────────────────────── */}
          {activeEntry && (
            <ResultsPanel entry={activeEntry} />
          )}

          {/* ── Empty state ─────────────────────────────────────────────── */}
          {!activeEntry && !isLoading && !parseError && (
            <EmptyState onSelect={handleAsk} />
          )}
        </main>
      </div>
    </div>
  );
}

// ── Results Panel ──────────────────────────────────────────────────────────────
function ResultsPanel({ entry }: { entry: HistoryEntry }) {
  const { response } = entry;

  return (
    <div className="flex flex-col gap-5">
      {/* Question header */}
      <div className="flex items-start gap-3">
        <div className="h-7 w-7 rounded-full bg-[#1a1a1a] border border-[rgba(255,255,255,0.08)] flex items-center justify-center flex-shrink-0 mt-0.5">
          <svg className="h-3 w-3 text-[#888]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-white font-medium leading-relaxed">{entry.question}</p>
          <p className="text-[10px] text-[#444] mt-1">
            {entry.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
      </div>

      {/* Direct answer */}
      {response.questionAnswer && (
        <div className="flex items-start gap-3">
          <div className="h-7 w-7 rounded-full bg-[rgba(0,112,243,0.12)] border border-[rgba(0,112,243,0.25)] flex items-center justify-center flex-shrink-0 mt-0.5">
            <svg className="h-3 w-3 text-[#0070f3]" viewBox="0 0 76 65" fill="currentColor">
              <path d="M37.5274 0L75.0548 65H0L37.5274 0Z" />
            </svg>
          </div>
          <div className="flex-1">
            <p className="text-sm text-white leading-relaxed">{response.questionAnswer}</p>
          </div>
        </div>
      )}

      {/* Advisor + signals row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {response.advisorInsight && (
          <div className="rounded-lg border border-[rgba(0,112,243,0.15)] bg-[rgba(0,112,243,0.05)] px-4 py-3">
            <p className="text-[10px] text-[#0070f3] font-medium mb-1.5">OpenAI Advisor</p>
            <p className="text-xs text-[rgba(255,255,255,0.6)] leading-relaxed">{response.advisorInsight}</p>
          </div>
        )}
        {response.keyInsights?.length > 0 && (
          <div className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#111] px-4 py-3">
            <p className="text-[10px] text-[#555] font-medium uppercase tracking-wider mb-2">Feed Signals</p>
            <div className="flex flex-col gap-1.5">
              {response.keyInsights.slice(0, 3).map((ins, i) => (
                <div key={i} className="flex items-start gap-2">
                  <span className="text-[#50e3c2] text-[10px] mt-0.5 flex-shrink-0">↑</span>
                  <span className="text-xs text-[#888] leading-relaxed">{ins}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Executor summary */}
      <div className="border-l-2 border-[#ff6b00] pl-4">
        <p className="text-[10px] text-[#ff6b00] font-medium mb-1">Anthropic Executor summary</p>
        <p className="text-sm text-[rgba(255,255,255,0.8)] leading-relaxed">{response.summary}</p>
      </div>

      {/* Recommendations grid */}
      <div>
        <p className="text-[10px] font-medium text-[#555] uppercase tracking-wider mb-3">Recommendations</p>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {response.recommendations?.map((rec, i) => (
            <RecommendationCard key={i} rec={rec} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Recommendation card ────────────────────────────────────────────────────────
function RecommendationCard({ rec, index }: { rec: AgentRecommendation; index: number }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#111] flex flex-col overflow-hidden">
      {/* Card header */}
      <div className="px-4 pt-4 pb-3 flex flex-col gap-1.5 flex-1">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[10px] font-mono text-[#444]">0{index + 1}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded border border-[rgba(80,227,194,0.25)] bg-[rgba(80,227,194,0.06)] text-[#50e3c2]">
            {rec.relevanceScore}/10
          </span>
        </div>
        <h3 className="text-sm font-semibold text-white leading-snug">{rec.name}</h3>
        <p className="text-xs text-[#888] leading-relaxed">{rec.description}</p>
      </div>

      {/* Tools */}
      {rec.tools?.length > 0 && (
        <div className="px-4 pb-3 flex flex-wrap gap-1">
          {rec.tools.slice(0, 5).map((t) => (
            <span
              key={t}
              className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                t.toLowerCase().includes("vercel")
                  ? "border border-[rgba(0,112,243,0.3)] bg-[rgba(0,112,243,0.08)] text-[#0070f3]"
                  : "border border-[rgba(255,255,255,0.07)] bg-[rgba(255,255,255,0.03)] text-[#666]"
              }`}
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {/* Key tip */}
      <div className="mx-4 mb-3 rounded border border-[rgba(0,112,243,0.15)] bg-[rgba(0,112,243,0.05)] px-3 py-2">
        <p className="text-[10px] text-[#0070f3] font-medium mb-0.5">Key tip</p>
        <p className="text-xs text-[rgba(255,255,255,0.55)] leading-relaxed">{rec.keyTip}</p>
      </div>

      {/* Meta row */}
      <div className="px-4 pb-4 flex items-center gap-3 text-xs text-[#555]">
        <span>⏱ {rec.effort}</span>
        <span className="text-[#2a2a2a]">·</span>
        <span className="truncate">↑ {rec.impact}</span>
      </div>
    </div>
  );
}

// ── Empty state ────────────────────────────────────────────────────────────────
function EmptyState({ onSelect }: { onSelect: (q: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-6">
      <div className="h-12 w-12 rounded-xl bg-[#111] border border-[rgba(255,255,255,0.08)] flex items-center justify-center">
        <svg className="h-5 w-5 text-[#555]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
        </svg>
      </div>
      <div className="text-center">
        <p className="text-sm text-[#888] mb-1">Ask the agent anything</p>
        <p className="text-xs text-[#444]">Grounded in your live X feed · OpenAI analyzes · Anthropic generates</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 w-full max-w-2xl">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => onSelect(p)}
            className="text-left px-4 py-3 rounded-lg border border-[rgba(255,255,255,0.06)] bg-[#111] hover:bg-[#161616] hover:border-[rgba(255,255,255,0.1)] transition-all text-xs text-[#666] hover:text-[#999] leading-relaxed"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
