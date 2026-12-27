"use client";

import { useState } from "react";
import type { FieldStory } from "./StoryOfTheDayView";

const STORY_VIBES = [
  "Offbeat Places",
  "Nature Trails",
  "No Crowds",
  "Slow Travel",
  "Train Journeys",
  "Local Food",
  "Mountain Treks",
];

type SubmittedSpot = {
  id: string;
  placeName: string;
  state: string;
  crowdLevel: string;
  bestTime: string;
  foodAndTaste: string;
  worthItBuy: string;
  howToReachAndFare: string;
  notes: string;
};

export default function AddExperienceView({
  darkMode,
  onPublishStory,
  onGoToStories,
}: {
  darkMode: boolean;
  onPublishStory: (story: FieldStory) => void;
  onGoToStories: () => void;
}) {
  const [entryType, setEntryType] = useState<"story" | "spot">("story");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Story Form State
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState("");
  const [vibe, setVibe] = useState("Offbeat Places");
  const [body, setBody] = useState("");

  // Offbeat Spot / Tip Form State
  const [placeName, setPlaceName] = useState("");
  const [stateName, setStateName] = useState("");
  const [crowdLevel, setCrowdLevel] = useState("Very Low");
  const [bestTime, setBestTime] = useState("");
  const [foodAndTaste, setFoodAndTaste] = useState("");
  const [worthItBuy, setWorthItBuy] = useState("");
  const [howToReachAndFare, setHowToReachAndFare] = useState("");
  const [spotNotes, setSpotNotes] = useState("");
  const [submittedSpots, setSubmittedSpots] = useState<SubmittedSpot[]>([]);

  const handleStorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    const paragraphs = body
      .split("\n")
      .map((p) => p.trim())
      .filter(Boolean);

    const wordCount = body.trim().split(/\s+/).length;
    const readMins = Math.max(1, Math.ceil(wordCount / 180));

    const newStory: FieldStory = {
      id: `story-${Date.now()}`,
      title: title.trim(),
      author: author.trim() || "Explorer",
      location: location.trim() || "On the Trail",
      date: "Just Published",
      readTime: `${readMins} min read`,
      vibe,
      excerpt: paragraphs[0]?.slice(0, 140) || title.trim(),
      content: paragraphs.length > 0 ? paragraphs : [body.trim()],
      likes: 1,
    };

    onPublishStory(newStory);
    setTitle("");
    setLocation("");
    setBody("");
    setSuccessMsg("Your field story is now live in Story of the Day!");
  };

  const handleSpotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeName.trim() || !spotNotes.trim()) return;

    const newSpot: SubmittedSpot = {
      id: `spot-${Date.now()}`,
      placeName: placeName.trim(),
      state: stateName.trim() || "India",
      crowdLevel,
      bestTime: bestTime.trim() || "Check local season",
      foodAndTaste: foodAndTaste.trim(),
      worthItBuy: worthItBuy.trim(),
      howToReachAndFare: howToReachAndFare.trim(),
      notes: spotNotes.trim(),
    };

    setSubmittedSpots((prev) => [newSpot, ...prev]);
    setPlaceName("");
    setStateName("");
    setBestTime("");
    setFoodAndTaste("");
    setWorthItBuy("");
    setHowToReachAndFare("");
    setSpotNotes("");
    setSuccessMsg(
      `Thanks! "${newSpot.placeName}" has been logged — once Supabase is connected, community spots will publish straight to Offbeat Places & Travel Planner.`
    );
  };

  const cardClass = darkMode
    ? "bg-[#181C1A]/90 border-[#C9A24D]/20"
    : "bg-[#FAF7F0] border-[#065F46]/15 shadow-sm";

  const inputClass = darkMode
    ? "bg-[#141716] border-[#C9A24D]/30 focus:border-[#C9A24D] text-[#F5F0E6]"
    : "bg-white border-[#065F46]/25 focus:border-[#065F46] text-[#18181B]";

  return (
    <div className="relative z-10 w-full max-w-4xl mx-auto text-left">
      {/* Header */}
      <div className="mb-7 pb-5 border-b border-[#C9A24D]/20">
        <span className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-[0.25em] text-[#C9A24D]">
          Add Your Experience
        </span>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-semibold mt-1">
          Leave Notes for the Next Explorer
        </h1>
        <p className="text-sm opacity-70 mt-1.5">
          Share a real travel story or log a hidden place with honest fares, local food notes, and crowd updates.
        </p>
      </div>

      {/* Mode Switcher */}
      <div className="flex gap-2.5 mb-6">
        <button
          type="button"
          onClick={() => {
            setEntryType("story");
            setSuccessMsg(null);
          }}
          className={`px-5 py-2.5 rounded-full text-xs font-semibold border transition ${
            entryType === "story"
              ? "bg-[#065F46] text-[#F5F0E6] border-[#C9A24D]"
              : darkMode
              ? "border-[#C9A24D]/25 opacity-75 hover:opacity-100"
              : "border-[#065F46]/25 opacity-75 hover:opacity-100"
          }`}
        >
          Write a Field Story
        </button>
        <button
          type="button"
          onClick={() => {
            setEntryType("spot");
            setSuccessMsg(null);
          }}
          className={`px-5 py-2.5 rounded-full text-xs font-semibold border transition ${
            entryType === "spot"
              ? "bg-[#065F46] text-[#F5F0E6] border-[#C9A24D]"
              : darkMode
              ? "border-[#C9A24D]/25 opacity-75 hover:opacity-100"
              : "border-[#065F46]/25 opacity-75 hover:opacity-100"
          }`}
        >
          Log an Offbeat Place &amp; Tips
        </button>
      </div>

      {/* Success Banner */}
      {successMsg && (
        <div className="p-4 rounded-xl border border-[#C9A24D]/50 bg-[#065F46]/25 mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">{successMsg}</p>
          {entryType === "story" && (
            <button
              onClick={onGoToStories}
              className="text-xs font-semibold text-[#C9A24D] hover:underline shrink-0"
            >
              Read in Story of the Day →
            </button>
          )}
        </div>
      )}

      {/* FORM 1: FIELD STORY */}
      {entryType === "story" ? (
        <form
          onSubmit={handleStorySubmit}
          className={`p-6 sm:p-8 rounded-xl border space-y-5 ${cardClass}`}
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                Story Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Missed the Last Bus to Tirthan"
                className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
              />
            </div>

            <div>
              <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                Your Name
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g., Raunak"
                className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                Location / Route
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Tirthan Valley, Himachal"
                className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
              />
            </div>

            <div>
              <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                Vibe Tag
              </label>
              <select
                value={vibe}
                onChange={(e) => setVibe(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
              >
                {STORY_VIBES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
              Your Story *
            </label>
            <textarea
              required
              rows={6}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write what happened, who you met, or what made the place unforgettable..."
              className={`w-full px-4 py-3 rounded-lg text-sm outline-none border resize-y ${inputClass}`}
            />
          </div>

          <button
            type="submit"
            className="px-7 py-2.5 rounded-full text-sm font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition"
          >
            Publish Field Story
          </button>
        </form>
      ) : (
        /* FORM 2: OFFBEAT SPOT & PRACTICAL TIPS */
        <div className="space-y-6">
          <form
            onSubmit={handleSpotSubmit}
            className={`p-6 sm:p-8 rounded-xl border space-y-5 ${cardClass}`}
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                  Place Name *
                </label>
                <input
                  type="text"
                  required
                  value={placeName}
                  onChange={(e) => setPlaceName(e.target.value)}
                  placeholder="e.g., Shangarh, Sainj Valley"
                  className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
                />
              </div>

              <div>
                <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                  State / Region
                </label>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="e.g., Himachal Pradesh"
                  className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                  Crowd Level You Experienced
                </label>
                <select
                  value={crowdLevel}
                  onChange={(e) => setCrowdLevel(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
                >
                  <option value="Very Low">Very Low (almost empty)</option>
                  <option value="Low">Low (quiet &amp; peaceful)</option>
                  <option value="Moderate">Moderate (busy on weekends)</option>
                </select>
              </div>

              <div>
                <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                  Best Time to Visit
                </label>
                <input
                  type="text"
                  value={bestTime}
                  onChange={(e) => setBestTime(e.target.value)}
                  placeholder="e.g., March – May, Oct – Nov"
                  className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                  Traditional Food &amp; Taste
                </label>
                <input
                  type="text"
                  value={foodAndTaste}
                  onChange={(e) => setFoodAndTaste(e.target.value)}
                  placeholder="e.g., Siddu — soft steamed bread with nutty walnut filling"
                  className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
                />
              </div>

              <div>
                <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                  Worth-It Buy &amp; Price (₹)
                </label>
                <input
                  type="text"
                  value={worthItBuy}
                  onChange={(e) => setWorthItBuy(e.target.value)}
                  placeholder="e.g., Local orchard apple jam (₹250)"
                  className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
                />
              </div>
            </div>

            <div>
              <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                How to Reach &amp; Latest Fare
              </label>
              <input
                type="text"
                value={howToReachAndFare}
                onChange={(e) => setHowToReachAndFare(e.target.value)}
                placeholder="e.g., Bus from Aut Tunnel to Sainj (₹80), then shared cab (₹150)"
                className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
              />
            </div>

            <div>
              <label className="block font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D] mb-2">
                Why Is It Special? *
              </label>
              <textarea
                required
                rows={4}
                value={spotNotes}
                onChange={(e) => setSpotNotes(e.target.value)}
                placeholder="Share honest trail tips, hidden viewpoints, or homestay advice..."
                className={`w-full px-4 py-3 rounded-lg text-sm outline-none border resize-y ${inputClass}`}
              />
            </div>

            <button
              type="submit"
              className="px-7 py-2.5 rounded-full text-sm font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition"
            >
              Submit Offbeat Spot
            </button>
          </form>

          {/* Recently Submitted Spots */}
          {submittedSpots.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-widest text-[#C9A24D]">
                Your Submitted Spots ({submittedSpots.length})
              </h3>
              {submittedSpots.map((spot) => (
                <div
                  key={spot.id}
                  className={`p-5 rounded-xl border ${cardClass}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-[family-name:var(--font-playfair)] text-xl font-semibold">
                      {spot.placeName}, {spot.state}
                    </h4>
                    <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase px-2.5 py-1 rounded-full bg-[#065F46]/30 text-[#C9A24D]">
                      Crowd: {spot.crowdLevel}
                    </span>
                  </div>
                  <p className="text-sm opacity-80 mt-2">{spot.notes}</p>
                  {spot.howToReachAndFare && (
                    <p className="text-xs opacity-70 mt-2">
                      <strong className="text-[#C9A24D]">Reach &amp; Fare:</strong>{" "}
                      {spot.howToReachAndFare}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}