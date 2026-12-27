"use client";

import { useState } from "react";

type Terrain =
  | "All"
  | "Mountains"
  | "Valleys & Forests"
  | "Coast & Backwaters"
  | "Heritage & Boulders";

type OffbeatPlace = {
  id: string;
  name: string;
  state: string;
  terrain: Exclude<Terrain, "All">;
  crowdLevel: "Very Low" | "Low";
  bestMonths: string;
  nearestHub: string;
  summary: string;
  vibes: string[];
  plannerQuery: string;
};

const OFFBEAT_PLACES: OffbeatPlace[] = [
  {
    id: "kalap",
    name: "Kalap",
    state: "Uttarakhand",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Apr – Jun · Dec – Feb",
    nearestHub: "Dehradun (7–8 hrs drive + short walk)",
    summary:
      "A silent wooden-house village tucked in the Tons Valley with cedar trails, zero tourist traffic, and pitch-black starry skies.",
    vibes: ["Nature Trails", "No Crowds", "Stargazing"],
    plannerQuery: "Kalap",
  },
  {
    id: "demul",
    name: "Demul",
    state: "Himachal Pradesh",
    terrain: "Mountains",
    crowdLevel: "Very Low",
    bestMonths: "Jun – Sep",
    nearestHub: "Kaza, Spiti Valley (1.5 hrs drive)",
    summary:
      "High-altitude Spitian village where families rotate hosting travelers in traditional mud-brick homestays surrounded by barley fields.",
    vibes: ["Offbeat Places", "Slow Travel", "No Crowds"],
    plannerQuery: "Spiti Valley",
  },
  {
    id: "ziro",
    name: "Ziro Valley (Hong & Hari)",
    state: "Arunachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Low",
    bestMonths: "Mar – May · Sep – Nov",
    nearestHub: "Naharlagun Railway Station (3.5 hrs drive)",
    summary:
      "Pine-ringed plateau of the Apatani tribe, famous for misty bamboo forests, terraced wet-rice fields, and unhurried cycling loops.",
    vibes: ["Slow Travel", "Local Food", "Nature Trails"],
    plannerQuery: "Ziro Valley",
  },
  {
    id: "aghanashini",
    name: "Aghanashini Backwaters",
    state: "Karnataka",
    terrain: "Coast & Backwaters",
    crowdLevel: "Very Low",
    bestMonths: "Oct – Feb",
    nearestHub: "Gokarna Road Station (30 mins)",
    summary:
      "Untouched estuary and quiet fishing hamlets just south of Gokarna — wooden ferry crossings, mangroves, and deserted sunset coves.",
    vibes: ["No Crowds", "Slow Travel", "Train Journeys"],
    plannerQuery: "Gokarna",
  },
  {
    id: "anegundi",
    name: "Anegundi",
    state: "Karnataka",
    terrain: "Heritage & Boulders",
    crowdLevel: "Low",
    bestMonths: "Nov – Feb",
    nearestHub: "Hosapete Junction (45 mins)",
    summary:
      "Older than Hampi and across the Tungabhadra River — quiet granite boulder lanes, banana-fiber craft workshops, and empty sunrise hills.",
    vibes: ["Offbeat Places", "Local Food", "Slow Travel"],
    plannerQuery: "Hampi",
  },
  {
    id: "mudh",
    name: "Mudh Village (Pin Valley)",
    state: "Himachal Pradesh",
    terrain: "Valleys & Forests",
    crowdLevel: "Very Low",
    bestMonths: "Jun – Sep",
    nearestHub: "Kaza, Spiti Valley (2 hrs drive)",
    summary:
      "The last motorable village in Pin Valley National Park, framed by dramatic red-brown ridges and glacial streams.",
    vibes: ["Mountain Treks", "Nature Trails", "No Crowds"],
    plannerQuery: "Spiti Valley",
  },
];

const TERRAINS: Terrain[] = [
  "All",
  "Mountains",
  "Valleys & Forests",
  "Coast & Backwaters",
  "Heritage & Boulders",
];

export default function OffbeatPlacesView({
  darkMode,
  onOpenPlanner,
  onOpenAddExperience,
}: {
  darkMode: boolean;
  onOpenPlanner: (destination: string) => void;
  onOpenAddExperience: () => void;
}) {
  const [selectedTerrain, setSelectedTerrain] = useState<Terrain>("All");
  const [search, setSearch] = useState("");
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredPlaces = OFFBEAT_PLACES.filter((place) => {
    const matchesTerrain =
      selectedTerrain === "All" || place.terrain === selectedTerrain;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      place.name.toLowerCase().includes(q) ||
      place.state.toLowerCase().includes(q) ||
      place.summary.toLowerCase().includes(q) ||
      place.vibes.some((v) => v.toLowerCase().includes(q));
    return matchesTerrain && matchesSearch;
  });

  const cardClass = darkMode
    ? "bg-[#181C1A]/90 border-[#C9A24D]/20"
    : "bg-[#FAF7F0] border-[#065F46]/15 shadow-sm";

  const inputClass = darkMode
    ? "bg-[#141716] border-[#C9A24D]/30 focus:border-[#C9A24D] text-[#F5F0E6]"
    : "bg-white border-[#065F46]/25 focus:border-[#065F46] text-[#18181B]";

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 pb-5 border-b border-[#C9A24D]/20">
        <div>
          <span className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-[0.25em] text-[#C9A24D]">
            Offbeat Places
          </span>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-semibold mt-1">
            Quiet Trails &amp; Hidden Corners
          </h1>
          <p className="text-sm opacity-70 mt-1.5">
            Low-crowd destinations worth the detour — verified for peace, local character, and unhurried travel.
          </p>
        </div>

        <button
          onClick={onOpenAddExperience}
          className="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#065F46] hover:bg-[#047857] text-[#F5F0E6] border border-[#C9A24D]/40 transition shrink-0 self-start sm:self-auto"
        >
          + Submit an Offbeat Spot
        </button>
      </div>

      {/* Search & Terrain Filters */}
      <div className={`p-5 rounded-xl border mb-7 space-y-4 ${cardClass}`}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by place, state, or vibe (e.g., Uttarakhand, stargazing, quiet)..."
          className={`w-full px-4 py-2.5 rounded-full text-sm outline-none border ${inputClass}`}
        />

        <div className="flex flex-wrap gap-2">
          {TERRAINS.map((terrain) => {
            const active = selectedTerrain === terrain;
            return (
              <button
                key={terrain}
                onClick={() => setSelectedTerrain(terrain)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                  active
                    ? "bg-[#065F46] text-[#F5F0E6] border-[#C9A24D]"
                    : darkMode
                    ? "border-[#C9A24D]/25 opacity-75 hover:opacity-100"
                    : "border-[#065F46]/25 opacity-75 hover:opacity-100"
                }`}
              >
                {terrain}
              </button>
            );
          })}
        </div>
      </div>

      {/* Offbeat Cards Grid */}
      {filteredPlaces.length === 0 ? (
        <div className={`p-8 rounded-xl border text-center ${cardClass}`}>
          <p className="text-sm opacity-70">
            No offbeat spots match &ldquo;{search}&rdquo; in this category yet.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filteredPlaces.map((place) => {
            const isSaved = savedIds.includes(place.id);
            return (
              <div
                key={place.id}
                className={`p-6 rounded-xl border flex flex-col justify-between transition hover:border-[#C9A24D]/55 ${cardClass}`}
              >
                <div>
                  {/* Top Row: State + Crowd Badge */}
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D]">
                      {place.state} · {place.terrain}
                    </span>
                    <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#065F46]/30 text-[#C9A24D] border border-[#C9A24D]/30 shrink-0">
                      Crowd: {place.crowdLevel}
                    </span>
                  </div>

                  {/* Place Name */}
                  <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold mb-2">
                    {place.name}
                  </h2>

                  {/* Description */}
                  <p className="text-sm opacity-80 leading-relaxed mb-4">
                    {place.summary}
                  </p>

                  {/* Vibe Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {place.vibes.map((vibe) => (
                      <span
                        key={vibe}
                        className={`text-xs px-2.5 py-1 rounded-full border ${
                          darkMode
                            ? "border-[#C9A24D]/25 opacity-80"
                            : "border-[#065F46]/25 opacity-80"
                        }`}
                      >
                        {vibe}
                      </span>
                    ))}
                  </div>

                  {/* Practical Field Notes */}
                  <div className="text-xs space-y-1.5 pt-3 border-t border-[#C9A24D]/15 opacity-80">
                    <p>
                      <span className="font-[family-name:var(--font-space-mono)] text-[#C9A24D]">
                        BEST TIME:
                      </span>{" "}
                      {place.bestMonths}
                    </p>
                    <p>
                      <span className="font-[family-name:var(--font-space-mono)] text-[#C9A24D]">
                        REACH VIA:
                      </span>{" "}
                      {place.nearestHub}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2.5 mt-5 pt-2">
                  <button
                    onClick={() => onOpenPlanner(place.plannerQuery)}
                    className="flex-1 py-2.5 rounded-full text-xs font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition"
                  >
                    Open Field Guide →
                  </button>
                  <button
                    onClick={() => toggleSave(place.id)}
                    className={`px-4 py-2.5 rounded-full text-xs font-semibold border transition ${
                      isSaved
                        ? "bg-[#065F46] text-[#F5F0E6] border-[#C9A24D]"
                        : darkMode
                        ? "border-[#C9A24D]/30 hover:border-[#C9A24D]"
                        : "border-[#065F46]/30 hover:border-[#065F46]"
                    }`}
                  >
                    {isSaved ? "✓ Saved" : "Save"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}