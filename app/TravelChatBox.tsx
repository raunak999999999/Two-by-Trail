"use client";

import { useState } from "react";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

export default function TravelChatBox({
  darkMode,
  destination,
  guide,
}: {
  darkMode: boolean;
  destination?: string;
  guide?: unknown;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", text: q }];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          destination,
          guideContext: guide || null,
          history: messages,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
      } else {
        setMessages([
          ...nextMessages,
          { role: "assistant", text: data.answer },
        ]);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const cardClass = darkMode
    ? "bg-[#181C1A]/90 border-[#C9A24D]/25"
    : "bg-[#FAF7F0] border-[#065F46]/15 shadow-sm";

  const inputClass = darkMode
    ? "bg-[#141716] border-[#C9A24D]/30 focus:border-[#C9A24D] text-[#F5F0E6]"
    : "bg-white border-[#065F46]/25 focus:border-[#065F46] text-[#18181B]";

  return (
    <div className={`p-6 rounded-xl border mt-8 space-y-4 ${cardClass}`}>
      <div className="border-b border-[#C9A24D]/15 pb-3">
        <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-[0.25em] text-[#C9A24D]">
          Ask Two by Trail
        </span>
        <h3 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mt-0.5">
          {destination
            ? `Ask anything about ${destination}`
            : "Ask a direct travel question"}
        </h3>
        <p className="text-xs opacity-70 mt-1">
          Follow up on routes, packing, safety, best viewpoints, or local transport.
        </p>
      </div>

      {/* Quick Starter Prompts */}
      {messages.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {[
            "Is it safe for a solo traveler?",
            "Best budget stay area?",
            "What should I pack?",
          ].map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setInput(suggestion)}
              className="text-xs px-3 py-1.5 rounded-full border border-[#C9A24D]/30 hover:border-[#C9A24D] opacity-80 hover:opacity-100 transition"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Conversation History */}
      {messages.length > 0 && (
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`p-3.5 rounded-lg text-sm whitespace-pre-line leading-relaxed max-w-[88%] ${
                m.role === "user"
                  ? "ml-auto bg-[#065F46] text-[#F5F0E6]"
                  : darkMode
                  ? "bg-[#141716] border border-[#C9A24D]/20"
                  : "bg-white border border-[#065F46]/15"
              }`}
            >
              {m.text}
            </div>
          ))}
          {loading && (
            <p className="text-xs opacity-60 italic">Thinking...</p>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-[#C9A24D] border border-[#C9A24D]/30 bg-[#C9A24D]/10 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about buses, weather, permits, hidden spots..."
          className={`flex-1 px-4 py-2.5 rounded-full text-sm outline-none border ${inputClass}`}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] disabled:opacity-50 transition"
        >
          {loading ? "..." : "Ask"}
        </button>
      </form>
    </div>
  );
}