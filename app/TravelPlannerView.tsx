"use client";

import { useState, useEffect } from "react";

const GUIDE_LIMIT_KEY = "tbt_guest_guides_used";
const CHAT_LIMIT_KEY = "tbt_guest_chats_used";

const LOADING_STEPS = [
  "Mapping quiet routes & hidden detours...",
  "Checking local train & bus connections...",
  "Spotting offbeat stays & slow dhabas...",
  "Matching the pace to your travel vibe...",
  "Packing your day-by-day field guide...",
];

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

type WeatherData = {
  tempC: number;
  windKmh: number;
  summary: string;
};

type GuideData = {
  destination?: string;
  summary?: string;
  bestTime?: string;
  crowdLevel?: string;
  mustVisit?: string[];
  offbeatSpots?: string[];
  localFood?: string[];
  worthItBuys?: string[];
  howToReach?: string;
  dayPlan?: { day: string; plan: string }[];
};

const norm = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, " ");

export default function TravelPlannerView({
  darkMode,
  initialDestination = "",
  isLoggedIn = false,
  onRequireAuth,
}: {
  darkMode: boolean;
  initialDestination?: string;
  isLoggedIn?: boolean;
  onRequireAuth?: () => void;
}) {
  const [destination, setDestination] = useState(initialDestination);
  const [days, setDays] = useState("4");
  const [vibe, setVibe] = useState("Slow Travel & Zero Crowds");
  const [budget, setBudget] = useState("Moderate");
  const [guide, setGuide] = useState<GuideData | string | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [loadingGuide, setLoadingGuide] = useState(false);
  const [guideError, setGuideError] = useState<string>("");
  const [loadingStep, setLoadingStep] = useState(0);

  const [polishing, setPolishing] = useState(false);
  const [polishError, setPolishError] = useState("");

  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Ask me about quiet routes, sleeper train connections, homestays, or off-season packing for your trip.",
    },
  ]);
  const [loadingChat, setLoadingChat] = useState(false);

  useEffect(() => {
    if (initialDestination) {
      setDestination(initialDestination);
    }
  }, [initialDestination]);

  useEffect(() => {
    if (!loadingGuide) {
      setLoadingStep(0);
      return;
    }
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 2400);
    return () => clearInterval(interval);
  }, [loadingGuide]);

  const triggerAuth = () => {
    if (onRequireAuth) {
      onRequireAuth();
    }
  };

  const handleGenerateGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = destination.trim();
    if (!target) return;

    if (!isLoggedIn) {
      const used = Number(localStorage.getItem(GUIDE_LIMIT_KEY) || "0");
      if (used >= 1) {
        triggerAuth();
        return;
      }
      localStorage.setItem(GUIDE_LIMIT_KEY, String(used + 1));
    }

    setLoadingGuide(true);
    setGuide(null);
    setWeather(null);
    setGuideError("");
    setPolishError("");
    setFromCache(false);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: target,
          days: Number(days) || 4,
          vibe,
          budget,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setFromCache(Boolean(data.fromCache));
        setWeather(data.weather || null);
        if (data.guide && typeof data.guide === "object") {
          setGuide(data.guide as GuideData);
        } else {
          setGuide(
            data.plan ||
              (typeof data.guide === "string" ? data.guide : null) ||
              data.text ||
              JSON.stringify(data, null, 2)
          );
        }
      } else {
        const errData = await res.json().catch(() => null);
        setGuideError(
          errData?.error ||
            "Our live trail researcher is briefly busy right now. Please try again in a few seconds."
        );
      }
    } catch {
      setGuideError(
        "Could not generate a live guide right now. Please try again."
      );
    } finally {
      setLoadingGuide(false);
    }
  };

  const handlePolishGuide = async () => {
    if (!guide || typeof guide !== "object" || polishing) return;
    setPolishing(true);
    setPolishError("");

    const dayCount = Math.min(Math.max(Number(days) || 4, 1), 21);
    const cacheKey = `v2|${norm(destination)}|${dayCount}|${norm(budget)}|${norm(
      vibe
    )}`;

    try {
      const res = await fetch("/api/polish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guide,
          destination,
          days: dayCount,
          budget,
          vibe,
          cacheKey,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.guide) {
        setGuide(data.guide as GuideData);
        setFromCache(true);
      } else {
        setPolishError(
          data?.error ||
            "AI polish is busy right now — your base guide is still ready."
        );
      }
    } catch {
      setPolishError("Network error while polishing.");
    } finally {
      setPolishing(false);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = chatInput.trim();
    if (!question || loadingChat) return;

    if (!isLoggedIn) {
      const used = Number(localStorage.getItem(CHAT_LIMIT_KEY) || "0");
      if (used >= 1) {
        triggerAuth();
        return;
      }
      localStorage.setItem(CHAT_LIMIT_KEY, String(used + 1));
    }

    const historyToSend = [...messages, { role: "user" as const, text: question }];
    setMessages(historyToSend);
    setChatInput("");
    setLoadingChat(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          destination: destination || initialDestination || "India",
          history: historyToSend.slice(-6),
        }),
      });

      const data = await res.json().catch(() => null);

      if (res.ok) {
        const reply =
          data?.answer ||
          data?.reply ||
          data?.text ||
          "Got it — noted for your route.";
        setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
      } else {
        const errMsg =
          data?.error || `Trail Assistant returned ${res.status}.`;
        setMessages((prev) => [
          ...prev,
          { role: "assistant", text: `Error: ${errMsg}` },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Network error reaching /api/ask — please try again.",
        },
      ]);
    } finally {
      setLoadingChat(false);
    }
  };

  const cardClass = darkMode
    ? "bg-[#181C1A]/90 border-[#C9A24D]/20"
    : "bg-[#FAF7F0] border-[#065F46]/15 shadow-sm";

  const inputClass = darkMode
    ? "bg-[#141716] border-[#C9A24D]/30 text-[#F5F0E6]"
    : "bg-white border-[#065F46]/25 text-[#18181B]";

  const sectionLabelClass =
    "font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2";

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto text-left space-y-8">
      <div className="pb-5 border-b border-[#C9A24D]/20">
        <span className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-[0.25em] text-[#C9A24D]">
          Travel Planner
        </span>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-semibold mt-1">
          Build a Quiet, Vibe-Matched Guide
        </h1>
        <p className="text-sm opacity-75 mt-1.5">
          {isLoggedIn
            ? "Unlimited guides and trail chat unlocked."
            : "Guest preview: 1 free guide and 1 free trail chat before signing in."}
        </p>
      </div>

      <form
        onSubmit={handleGenerateGuide}
        className={`p-6 sm:p-8 rounded-xl border grid sm:grid-cols-4 gap-4 ${cardClass}`}
      >
        <div className="sm:col-span-2">
          <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-1.5">
            Destination
          </label>
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g., Khajuraho, Ukhimath, Spiti"
            className={`w-full px-4 py-2.5 rounded-lg border text-sm outline-none ${inputClass}`}
          />
        </div>

        <div>
          <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-1.5">
            Days
          </label>
          <input
            type="number"
            min={1}
            max={21}
            value={days}
            onChange={(e) => setDays(e.target.value)}
            className={`w-full px-4 py-2.5 rounded-lg border text-sm outline-none ${inputClass}`}
          />
        </div>

        <div>
          <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-1.5">
            Budget
          </label>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className={`w-full px-4 py-2.5 rounded-lg border text-sm outline-none ${inputClass}`}
          >
            <option value="Backpacker">Backpacker</option>
            <option value="Moderate">Moderate</option>
            <option value="Comfort">Comfort</option>
          </select>
        </div>

        <div className="sm:col-span-3">
          <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-1.5">
            Travel Vibe
          </label>
          <input
            type="text"
            value={vibe}
            onChange={(e) => setVibe(e.target.value)}
            className={`w-full px-4 py-2.5 rounded-lg border text-sm outline-none ${inputClass}`}
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loadingGuide}
            className="w-full py-2.5 px-5 rounded-lg text-sm font-semibold bg-[#065F46] hover:bg-[#047857] text-[#F5F0E6] border border-[#C9A24D]/35 transition disabled:opacity-60"
          >
            {loadingGuide ? "Building Guide..." : "Generate Guide"}
          </button>
        </div>
      </form>

      {loadingGuide && (
        <div
          className={`p-5 rounded-xl border flex items-center gap-4 ${cardClass}`}
        >
          <div className="w-5 h-5 rounded-full border-2 border-[#C9A24D] border-t-transparent animate-spin shrink-0" />
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-[#C9A24D]">
              {LOADING_STEPS[loadingStep]}
            </p>
            <p className="text-xs opacity-65">
              Researching {destination || "your route"} — cached guides load
              almost instantaneously next time.
            </p>
          </div>
        </div>
      )}

      {guideError && (
        <div className="p-4 rounded-xl border border-red-400/30 bg-red-500/10 text-sm text-red-300">
          {guideError}
        </div>
      )}

      {guide && (
        <section className={`p-6 sm:p-8 rounded-xl border space-y-6 ${cardClass}`}>
          <div className="space-y-1 border-b border-[#C9A24D]/20 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold">
                {typeof guide === "object" && guide.destination
                  ? guide.destination
                  : `Your ${destination} Route`}
              </h2>
              <div className="flex items-center gap-2">
                {fromCache && (
                  <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#065F46]/20 text-[#C9A24D] border border-[#C9A24D]/30">
                    Instant Cache
                  </span>
                )}
                {typeof guide === "object" && (
                  <button
                    type="button"
                    onClick={handlePolishGuide}
                    disabled={polishing}
                    className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-wider px-3 py-1 rounded-full border border-[#C9A24D]/40 text-[#C9A24D] hover:bg-[#C9A24D]/10 transition disabled:opacity-50"
                  >
                    {polishing ? "Polishing..." : "Polish with AI"}
                  </button>
                )}
              </div>
            </div>
            {polishError && (
              <p className="text-xs text-red-300">{polishError}</p>
            )}
          </div>

          {typeof guide === "string" ? (
            <div className="whitespace-pre-line text-sm leading-relaxed opacity-90">
              {guide}
            </div>
          ) : (
            <div className="space-y-6 text-sm leading-relaxed">
              {guide.summary && (
                <p className="opacity-90 text-base">{guide.summary}</p>
              )}

              {weather && (
                <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2 rounded-lg border border-[#C9A24D]/25 bg-[#C9A24D]/10 text-xs">
                  <span className="font-[family-name:var(--font-space-mono)] uppercase tracking-wider text-[#C9A24D]">
                    Live Weather
                  </span>
                  <span className="font-semibold">{weather.tempC}°C</span>
                  <span className="opacity-80">{weather.summary}</span>
                  <span className="opacity-65">Wind {weather.windKmh} km/h</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                {guide.bestTime && (
                  <div className="p-4 rounded-lg border border-[#C9A24D]/15 bg-[#C9A24D]/5">
                    <h3 className={sectionLabelClass}>Best Time</h3>
                    <p className="opacity-90">{guide.bestTime}</p>
                  </div>
                )}
                {guide.crowdLevel && (
                  <div className="p-4 rounded-lg border border-[#C9A24D]/15 bg-[#C9A24D]/5">
                    <h3 className={sectionLabelClass}>Crowd Level</h3>
                    <p className="opacity-90">{guide.crowdLevel}</p>
                  </div>
                )}
              </div>

              {guide.howToReach && (
                <div>
                  <h3 className={sectionLabelClass}>How to Reach</h3>
                  <p className="opacity-90">{guide.howToReach}</p>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-6">
                {guide.mustVisit && guide.mustVisit.length > 0 && (
                  <div>
                    <h3 className={sectionLabelClass}>Must Visit</h3>
                    <ul className="list-disc pl-5 space-y-1.5 opacity-90">
                      {guide.mustVisit.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {guide.offbeatSpots && guide.offbeatSpots.length > 0 && (
                  <div>
                    <h3 className={sectionLabelClass}>Offbeat Spots</h3>
                    <ul className="list-disc pl-5 space-y-1.5 opacity-90">
                      {guide.offbeatSpots.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {guide.localFood && guide.localFood.length > 0 && (
                  <div>
                    <h3 className={sectionLabelClass}>Local Food</h3>
                    <ul className="list-disc pl-5 space-y-1.5 opacity-90">
                      {guide.localFood.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {guide.worthItBuys && guide.worthItBuys.length > 0 && (
                  <div>
                    <h3 className={sectionLabelClass}>Worth-It Buys</h3>
                    <ul className="list-disc pl-5 space-y-1.5 opacity-90">
                      {guide.worthItBuys.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {guide.dayPlan && guide.dayPlan.length > 0 && (
                <div>
                  <h3 className={sectionLabelClass}>Day-by-Day Plan</h3>
                  <div className="space-y-3">
                    {guide.dayPlan.map((step, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-lg border border-[#C9A24D]/15 bg-[#065F46]/5"
                      >
                        <span className="font-semibold text-[#C9A24D] block mb-1">
                          {step.day}
                        </span>
                        <p className="opacity-90">{step.plan}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      <section className={`p-6 sm:p-8 rounded-xl border ${cardClass}`}>
        <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold mb-4">
          Trail Assistant Chat
        </h2>

        <div className="space-y-3 max-h-72 overflow-y-auto mb-4 pr-1">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-lg text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#065F46]/35 border border-[#C9A24D]/30 ml-8"
                  : darkMode
                  ? "bg-[#141716] border border-[#C9A24D]/15 mr-8"
                  : "bg-white border border-[#065F46]/15 mr-8"
              }`}
            >
              {msg.text}
            </div>
          ))}
        </div>

        <form onSubmit={handleSendChat} className="flex gap-3">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask a follow-up question about trains, stays, or timing..."
            className={`flex-1 px-4 py-2.5 rounded-lg border text-sm outline-none ${inputClass}`}
          />
          <button
            type="submit"
            disabled={loadingChat}
            className="px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition disabled:opacity-60"
          >
            {loadingChat ? "Sending..." : "Ask"}
          </button>
        </form>
      </section>
    </div>
  );
}