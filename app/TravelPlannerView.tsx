"use client";

import { useState, useEffect, type FormEvent } from "react";
import TravelChatBox from "./TravelChatBox";

const LOADING_LINES = [
  "Unfolding the topo map...",
  "Checking the sky & mountain winds...",
  "Asking locals where the crowds aren't...",
  "Tracing the quiet backroads...",
  "Pinning chai stops & trailheads...",
  "Reading notes from fellow explorers...",
];

const BUDGET_OPTIONS = [
  "Budget / Backpacker",
  "Mid-Range / Balanced",
  "Comfort / Slow Luxury",
];

const VIBE_OPTIONS = [
  "Offbeat & No Crowds",
  "Nature Trails & Views",
  "Local Culture & Food",
  "Slow & Peaceful",
  "Adventure & Trekking",
];

type DayPlanItem = {
  day: string;
  plan: string;
};

type TravelGuide = {
  destination: string;
  summary: string;
  bestTime: string;
  crowdLevel: string;
  mustVisit: string[];
  offbeatSpots: string[];
  localFood: string[];
  worthItBuys: string[];
  howToReach: string;
  dayPlan: DayPlanItem[];
};

export default function TravelPlannerView({
  darkMode,
  initialDestination = "",
}: {
  darkMode: boolean;
  initialDestination?: string;
}) {
  const [destination, setDestination] = useState(initialDestination);
  const [days, setDays] = useState("4 days");
  const [budget, setBudget] = useState(BUDGET_OPTIONS[0]);
  const [vibe, setVibe] = useState(VIBE_OPTIONS[0]);

  const [guide, setGuide] = useState<TravelGuide | null>(null);
  const [fromCache, setFromCache] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingIdx, setLoadingIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialDestination) {
      setDestination(initialDestination);
    }
  }, [initialDestination]);

  useEffect(() => {
    if (!loading) {
      setLoadingIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingIdx((prev: number) => (prev + 1) % LOADING_LINES.length);
    }, 2000);
    return () => clearInterval(timer);
  }, [loading]);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!destination.trim() || loading) return;

    setLoading(true);
    setError(null);
    setGuide(null);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: destination.trim(),
          days: days.trim() || "4 days",
          budget,
          vibe,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(
          data.error ||
            "Our live trail researcher is briefly busy right now. Please try again in a few seconds."
        );
      } else {
        setGuide(data.guide);
        setFromCache(Boolean(data.fromCache));
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const cardClass = darkMode
    ? "bg-[#181C1A]/90 border-[#C9A24D]/20"
    : "bg-[#FAF7F0] border-[#065F46]/15 shadow-sm";

  const inputClass = darkMode
    ? "bg-[#141716] border-[#C9A24D]/30 focus:border-[#C9A24D] text-[#F5F0E6]"
    : "bg-white border-[#065F46]/25 focus:border-[#065F46] text-[#18181B]";

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto text-left">
      <div className="mb-7 pb-5 border-b border-[#C9A24D]/20">
        <span className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-[0.25em] text-[#C9A24D]">
          Travel Planner • Hybrid Live Engine
        </span>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-semibold mt-1">
          Build Your Field Guide
        </h1>
        <p className="text-sm opacity-70 mt-1.5">
          Practical, crowd-aware itineraries cached for instant access — plus direct Q&amp;A below.
        </p>
      </div>

      <form
        onSubmit={handleGenerate}
        className={`p-6 rounded-xl border mb-8 space-y-5 ${cardClass}`}
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D] mb-1.5">
              Destination *
            </label>
            <input
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g., Ziro, Spiti, Kalap"
              className={`w-full px-3.5 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
            />
          </div>

          <div>
            <label className="block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D] mb-1.5">
              Duration
            </label>
            <input
              type="text"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              placeholder="e.g., 4 days"
              className={`w-full px-3.5 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
            />
          </div>

          <div>
            <label className="block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D] mb-1.5">
              Budget Style
            </label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
            >
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D] mb-1.5">
              Travel Vibe
            </label>
            <select
              value={vibe}
              onChange={(e) => setVibe(e.target.value)}
              className={`w-full px-3.5 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
            >
              {VIBE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !destination.trim()}
          className="px-7 py-2.5 rounded-full text-xs font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] disabled:opacity-65 transition"
        >
          {loading ? LOADING_LINES[loadingIdx] : "Generate Live Field Guide"}
        </button>

        {error && (
          <p className="text-xs text-[#C9A24D] border border-[#C9A24D]/30 bg-[#C9A24D]/10 rounded-lg px-4 py-2.5">
            {error}
          </p>
        )}
      </form>

      {guide && (
        <div className={`p-6 sm:p-8 rounded-xl border mb-8 space-y-6 ${cardClass}`}>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#C9A24D]/20 pb-4">
            <div>
              <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D]">
                Field Guide
              </span>
              <h2 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl font-semibold mt-0.5">
                {guide.destination}
              </h2>
            </div>
            {fromCache && (
              <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase px-2.5 py-1 rounded-full border border-[#C9A24D]/35 text-[#C9A24D]">
                Instant Cache
              </span>
            )}
          </div>

          <p className="text-sm leading-relaxed opacity-85">{guide.summary}</p>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-lg border border-[#C9A24D]/20">
              <span className="block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D] mb-1">
                Best Time to Visit
              </span>
              <p className="opacity-85">{guide.bestTime}</p>
            </div>
            <div className="p-4 rounded-lg border border-[#C9A24D]/20">
              <span className="block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D] mb-1">
                Crowd Level
              </span>
              <p className="opacity-85">{guide.crowdLevel}</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 text-sm">
            <div>
              <h3 className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D] mb-2">
                Must Visit
              </h3>
              <ul className="space-y-1.5 list-disc list-inside opacity-85">
                {(guide.mustVisit || []).map((item: string, i: number) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D] mb-2">
                Offbeat &amp; Hidden Spots
              </h3>
              <ul className="space-y-1.5 list-disc list-inside opacity-85">
                {(guide.offbeatSpots || []).map((item: string, i: number) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D] mb-2">
                Local Food
              </h3>
              <ul className="space-y-1.5 list-disc list-inside opacity-85">
                {(guide.localFood || []).map((item: string, i: number) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D] mb-2">
                Worth-It Buys
              </h3>
              <ul className="space-y-1.5 list-disc list-inside opacity-85">
                {(guide.worthItBuys || []).map((item: string, i: number) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-[#C9A24D]/20 text-sm">
            <span className="block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D] mb-1">
              How to Reach
            </span>
            <p className="opacity-85 leading-relaxed">{guide.howToReach}</p>
          </div>

          <div>
            <h3 className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D] mb-3">
              Day-by-Day Plan
            </h3>
            <div className="space-y-2.5">
              {(guide.dayPlan || []).map((d: DayPlanItem, i: number) => (
                <div
                  key={i}
                  className="p-3.5 rounded-lg border border-[#C9A24D]/20 text-sm"
                >
                  <span className="font-semibold text-[#C9A24D]">
                    {d.day}:
                  </span>{" "}
                  <span className="opacity-85">{d.plan}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <TravelChatBox
        darkMode={darkMode}
        destination={guide?.destination || destination}
        guide={guide}
      />
    </div>
  );
}