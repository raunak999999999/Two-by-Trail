"use client";

import { useState, useEffect } from "react";

const GUIDE_LIMIT_KEY = "tbt_guest_guides_used";
const CHAT_LIMIT_KEY = "tbt_guest_chats_used";
const DAILY_GUIDE_LIMIT = 3;
const DAILY_LIMIT_KEY = "tbt_daily_guides";
const PREVIOUS_GUIDES_KEY = "tbt_previous_guides";
const MAX_SAVED_GUIDES = 15;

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

type GuideState = GuideData | string | null;
type WeatherState = WeatherData | null;

type SavedGuide = {
  id: string;
  destination: string;
  days: string;
  budget: string;
  vibe: string;
  guide: GuideData;
  weather: WeatherData | null;
  isFallback?: boolean;
  savedAt: string;
};

const norm = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, " ");

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getDailyGuidesUsed(): number {
  if (typeof window === "undefined") return 0;
  try {
    const saved = JSON.parse(localStorage.getItem(DAILY_LIMIT_KEY) || "{}");
    return saved.date === getTodayKey() ? Number(saved.count) || 0 : 0;
  } catch {
    return 0;
  }
}

function incrementDailyGuidesUsed(): number {
  const count = getDailyGuidesUsed() + 1;
  localStorage.setItem(
    DAILY_LIMIT_KEY,
    JSON.stringify({ date: getTodayKey(), count })
  );
  return count;
}

function loadSavedGuides(): SavedGuide[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(PREVIOUS_GUIDES_KEY);
    return raw ? (JSON.parse(raw) as SavedGuide[]) : [];
  } catch {
    return [];
  }
}

function persistSavedGuides(list: SavedGuide[]) {
  try {
    localStorage.setItem(
      PREVIOUS_GUIDES_KEY,
      JSON.stringify(list.slice(0, MAX_SAVED_GUIDES))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export default function TravelPlannerView({
  darkMode,
  initialDestination = "",
  isLoggedIn = false,
  userEmail,
  onRequireAuth,
}: {
  darkMode: boolean;
  initialDestination?: string;
  isLoggedIn?: boolean;
  userEmail?: string | null;
  onRequireAuth?: () => void;
}) {
  const isUnlimitedUser =
    (userEmail || "").trim().toLowerCase() === "rrounak730@gmail.com";

  const [destination, setDestination] = useState(initialDestination);
  const [days, setDays] = useState("4");
  const [vibe, setVibe] = useState("Slow Travel & Zero Crowds");
  const [budget, setBudget] = useState("Moderate");
  const [guide, setGuide] = useState<GuideState>(null);
  const [weather, setWeather] = useState<WeatherState>(null);
  const [isFallback, setIsFallback] = useState(false);
  const [loadingGuide, setLoadingGuide] = useState(false);
  const [guideError, setGuideError] = useState<string>("");
  const [loadingStep, setLoadingStep] = useState(0);

  const [dailyUsed, setDailyUsed] = useState(0);
  const [previousGuides, setPreviousGuides] = useState<SavedGuide[]>([]);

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
    setDailyUsed(getDailyGuidesUsed());
    setPreviousGuides(loadSavedGuides());
  }, []);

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

  const saveGuideToHistory = (entry: Omit<SavedGuide, "id" | "savedAt">) => {
    const id = `${norm(entry.destination)}|${entry.days}|${norm(
      entry.budget
    )}|${norm(entry.vibe)}`;
    const newItem: SavedGuide = {
      ...entry,
      id,
      savedAt: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      }),
    };

    setPreviousGuides((prev) => {
      const updated = [newItem, ...prev.filter((g) => g.id !== id)].slice(
        0,
        MAX_SAVED_GUIDES
      );
      persistSavedGuides(updated);
      return updated;
    });
  };

  const handleOpenSavedGuide = (item: SavedGuide) => {
    setDestination(item.destination);
    setDays(item.days);
    setBudget(item.budget);
    setVibe(item.vibe);
    setGuide(item.guide);
    setWeather(item.weather);
    setIsFallback(Boolean(item.isFallback));
    setGuideError("");
    setPolishError("");
  };

  const handleDeleteSavedGuide = (id: string) => {
    setPreviousGuides((prev) => {
      const updated = prev.filter((g) => g.id !== id);
      persistSavedGuides(updated);
      return updated;
    });
  };

  const handleGenerateGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = destination.trim();
    if (!target || loadingGuide) return;

    if (!isLoggedIn) {
      const used = Number(localStorage.getItem(GUIDE_LIMIT_KEY) || "0");
      if (used >= 1) {
        triggerAuth();
        return;
      }
    } else if (!isUnlimitedUser) {
      const usedToday = getDailyGuidesUsed();
      if (usedToday >= DAILY_GUIDE_LIMIT) {
        setGuideError(
          "You've reached your daily limit of 3 guides. Reopen any saved guide below or come back tomorrow!"
        );
        return;
      }
    }

    setLoadingGuide(true);
    setGuide(null);
    setWeather(null);
    setIsFallback(false);
    setGuideError("");
    setPolishError("");

    const dayCount = Math.min(Math.max(Number(days) || 4, 1), 21);
    const maxAttempts = 2;

    try {
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const res = await fetch("/api/plan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              destination: target,
              days: dayCount,
              vibe,
              budget,
              allowFallback: attempt === maxAttempts,
              userEmail,
            }),
          });

          const data = await res.json().catch(() => null);

          if (res.ok && data?.guide) {
            const fallbackUsed = Boolean(data.isFallback);
            setWeather(data.weather || null);
            setIsFallback(fallbackUsed);

            if (typeof data.guide === "object") {
              const guideObj = data.guide as GuideData;
              setGuide(guideObj);
              saveGuideToHistory({
                destination: guideObj.destination || target,
                days: String(dayCount),
                budget,
                vibe,
                guide: guideObj,
                weather: data.weather || null,
                isFallback: fallbackUsed,
              });
            } else {
              setGuide(String(data.guide));
            }

            // Only count real AI/cached guides toward the daily/guest cap
            if (!fallbackUsed && !isUnlimitedUser) {
              if (!isLoggedIn) {
                const used = Number(
                  localStorage.getItem(GUIDE_LIMIT_KEY) || "0"
                );
                localStorage.setItem(GUIDE_LIMIT_KEY, String(used + 1));
              } else {
                setDailyUsed(incrementDailyGuidesUsed());
              }
            }
            return;
          }

          if (
            (res.status === 502 || res.status === 503) &&
            attempt < maxAttempts
          ) {
            await new Promise((r) => setTimeout(r, 2000));
            continue;
          }

          setGuideError(
            data?.error ||
              "Our live trail researcher is briefly busy right now. Please try again in a few seconds."
          );
          return;
        } catch {
          if (attempt < maxAttempts) {
            await new Promise((r) => setTimeout(r, 2000));
            continue;
          }
          setGuideError(
            "Could not generate a live guide right now. Please try again."
          );
          return;
        }
      }
    } finally {
      setLoadingGuide(false);
    }
  };

  const handlePolishGuide = async () => {
    if (!guide || typeof guide !== "object" || polishing) return;
    setPolishing(true);
    setPolishError("");

    const dayCount = Math.min(Math.max(Number(days) || 4, 1), 21);
    const cacheKey = `v3|${norm(destination)}|${dayCount}|${norm(budget)}|${norm(
      vibe
    )}`;

    const payload = JSON.stringify({
      guide,
      destination,
      days: dayCount,
      budget,
      vibe,
      cacheKey,
    });

    const maxAttempts = 2;

    try {
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const res = await fetch("/api/polish", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: payload,
          });
          const data = await res.json().catch(() => null);

          if (res.ok && data?.guide) {
            const polished = data.guide as GuideData;
            setGuide(polished);
            setIsFallback(false);
            saveGuideToHistory({
              destination: polished.destination || destination,
              days: String(dayCount),
              budget,
              vibe,
              guide: polished,
              weather,
              isFallback: false,
            });
            return;
          }

          if (
            (res.status === 502 || res.status === 503) &&
            attempt < maxAttempts
          ) {
            await new Promise((r) => setTimeout(r, 2000));
            continue;
          }

          setPolishError(
            data?.error ||
              "Could not regenerate right now — your current guide is unchanged."
          );
          return;
        } catch {
          if (attempt < maxAttempts) {
            await new Promise((r) => setTimeout(r, 2000));
            continue;
          }
          setPolishError("Network error while regenerating. Please try again.");
          return;
        }
      }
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
          {isUnlimitedUser
            ? "Unlimited daily guides enabled for your account."
            : isLoggedIn
            ? `${Math.max(0, DAILY_GUIDE_LIMIT - dailyUsed)} of ${DAILY_GUIDE_LIMIT} guides remaining today.`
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

      {previousGuides.length > 0 && (
        <section className={`p-5 sm:p-6 rounded-xl border space-y-3 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-wider text-[#C9A24D]">
              Previous Guides ({previousGuides.length})
            </h2>
            <span className="text-[11px] opacity-60">
              Click any guide to reopen
            </span>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {previousGuides.map((item) => (
              <div
                key={item.id}
                onClick={() => handleOpenSavedGuide(item)}
                className={`group relative p-3.5 rounded-lg border cursor-pointer transition ${
                  darkMode
                    ? "bg-[#141716] border-[#C9A24D]/20 hover:border-[#C9A24D]/55"
                    : "bg-white border-[#065F46]/15 hover:border-[#065F46]/45"
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSavedGuide(item.id);
                  }}
                  aria-label="Remove saved guide"
                  className="absolute top-2 right-2 text-xs opacity-40 hover:opacity-100 px-1.5 py-0.5 rounded"
                >
                  ✕
                </button>

                <p className="font-[family-name:var(--font-playfair)] font-semibold text-base pr-5 truncate">
                  {item.guide.destination || item.destination}
                </p>
                <p className="text-xs opacity-75 mt-0.5 truncate">
                  {item.days} {Number(item.days) === 1 ? "day" : "days"} ·{" "}
                  {item.budget}
                </p>
                <div className="flex items-center justify-between mt-2 text-[11px] opacity-60">
                  <span className="truncate pr-2">{item.vibe}</span>
                  <span className="shrink-0">{item.savedAt}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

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
              Researching {destination || "your route"} — crafting your tailored
              day-by-day trail guide.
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
                {typeof guide === "object" && isFallback && (
                  <button
                    type="button"
                    onClick={handlePolishGuide}
                    disabled={polishing}
                    className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-wider px-3 py-1 rounded-full border border-[#C9A24D]/40 text-[#C9A24D] hover:bg-[#C9A24D]/10 transition disabled:opacity-50"
                  >
                    {polishing ? "Refreshing..." : "Regenerate"}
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