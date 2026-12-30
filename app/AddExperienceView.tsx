"use client";

import { useState } from "react";
import { supabase } from "./supabaseClient";
import type { WeeklyStory } from "@/lib/weeklyStories";

const MAX_PHOTOS = 3;

const STORY_VIBES: WeeklyStory["vibe"][] = [
  "Slow Travel",
  "No Crowds",
  "Train Journeys",
  "Mountain Trails",
  "Coastal Calm",
  "Local Culture",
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
  photos?: string[];
};

export default function AddExperienceView({
  darkMode,
  onPublishStory,
  onGoToStories,
}: {
  darkMode: boolean;
  onPublishStory: (story: WeeklyStory) => void;
  onGoToStories: () => void;
}) {
  const [entryType, setEntryType] = useState<"story" | "spot">("story");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Story Form State
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState("");
  const [vibe, setVibe] = useState<WeeklyStory["vibe"]>("Slow Travel");
  const [body, setBody] = useState("");
  const [storyPhotos, setStoryPhotos] = useState<string[]>([]);
  const [uploadingStoryPhotos, setUploadingStoryPhotos] = useState(false);
  const [storyPhotoError, setStoryPhotoError] = useState<string | null>(null);

  // Offbeat Spot / Tip Form State
  const [placeName, setPlaceName] = useState("");
  const [stateName, setStateName] = useState("");
  const [crowdLevel, setCrowdLevel] = useState("Very Low");
  const [bestTime, setBestTime] = useState("");
  const [foodAndTaste, setFoodAndTaste] = useState("");
  const [worthItBuy, setWorthItBuy] = useState("");
  const [howToReachAndFare, setHowToReachAndFare] = useState("");
  const [spotNotes, setSpotNotes] = useState("");
  const [spotPhotos, setSpotPhotos] = useState<string[]>([]);
  const [uploadingSpotPhotos, setUploadingSpotPhotos] = useState(false);
  const [spotPhotoError, setSpotPhotoError] = useState<string | null>(null);
  const [submittedSpots, setSubmittedSpots] = useState<SubmittedSpot[]>([]);

  // Shared upload helper for up to 3 photos
  const uploadPhotos = async (
    e: React.ChangeEvent<HTMLInputElement>,
    currentPhotos: string[],
    setPhotos: React.Dispatch<React.SetStateAction<string[]>>,
    setUploading: React.Dispatch<React.SetStateAction<boolean>>,
    setError: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    setError(null);
    const remainingSlots = MAX_PHOTOS - currentPhotos.length;
    if (remainingSlots <= 0) {
      setError(`You can add up to ${MAX_PHOTOS} photos.`);
      e.target.value = "";
      return;
    }

    const filesToUpload = selectedFiles.slice(0, remainingSlots);
    if (selectedFiles.length > remainingSlots) {
      setError(
        `Only ${remainingSlots} more photo${remainingSlots > 1 ? "s" : ""} allowed (max ${MAX_PHOTOS}).`
      );
    }

    setUploading(true);
    const { data: userData } = await supabase.auth.getUser();
    const folder = userData.user?.id || "community";
    const uploadedUrls: string[] = [];

    for (const file of filesToUpload) {
      if (!file.type.startsWith("image/")) continue;
      if (file.size > 5 * 1024 * 1024) {
        setError("Skipped one or more images over 5 MB.");
        continue;
      }

      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `${folder}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("experience-photos")
        .upload(filePath, file);

      if (uploadError) {
        setError(`Upload failed: ${uploadError.message}`);
        continue;
      }

      const { data } = supabase.storage
        .from("experience-photos")
        .getPublicUrl(filePath);

      uploadedUrls.push(data.publicUrl);
    }

    setPhotos((prev) => [...prev, ...uploadedUrls].slice(0, MAX_PHOTOS));
    setUploading(false);
    e.target.value = "";
  };

  const handleStorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    const paragraphs = body
      .split("\n")
      .map((p) => p.trim())
      .filter(Boolean);

    const wordCount = body.trim().split(/\s+/).length;
    const readMins = Math.max(1, Math.ceil(wordCount / 180));

    const newStory: WeeklyStory & {
      author?: string;
      date?: string;
      likes?: number;
      photos?: string[];
    } = {
      id: `story-${Date.now()}`,
      weekNumber: 0,
      title: title.trim(),
      author: author.trim() || "Explorer",
      location: location.trim() || "On the Trail",
      date: "Just Published",
      readTime: `${readMins} min read`,
      vibe,
      excerpt: paragraphs[0]?.slice(0, 140) || title.trim(),
      content: paragraphs.length > 0 ? paragraphs : [body.trim()],
      likes: 1,
      photos: storyPhotos,
    };

    onPublishStory(newStory);
    setTitle("");
    setLocation("");
    setBody("");
    setStoryPhotos([]);
    setStoryPhotoError(null);
    setSuccessMsg("Your field story is now live in Story of the Week!");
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
      photos: spotPhotos,
    };

    setSubmittedSpots((prev) => [newSpot, ...prev]);
    setPlaceName("");
    setStateName("");
    setBestTime("");
    setFoodAndTaste("");
    setWorthItBuy("");
    setHowToReachAndFare("");
    setSpotNotes("");
    setSpotPhotos([]);
    setSpotPhotoError(null);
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

  const renderPhotoPicker = (
    photos: string[],
    setPhotos: React.Dispatch<React.SetStateAction<string[]>>,
    uploading: boolean,
    setUploading: React.Dispatch<React.SetStateAction<boolean>>,
    error: string | null,
    setError: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    const atLimit = photos.length >= MAX_PHOTOS;
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <label
            className={`inline-block px-4 py-2 rounded-full text-xs font-semibold border transition ${
              atLimit || uploading
                ? "border-[#C9A24D]/20 opacity-50 cursor-not-allowed"
                : "border-[#C9A24D]/40 text-[#C9A24D] hover:bg-[#C9A24D]/10 cursor-pointer"
            }`}
          >
            {uploading
              ? "Uploading..."
              : atLimit
              ? "3 / 3 Photos Added"
              : "+ Add Photos (Max 3)"}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading || atLimit}
              onChange={(e) =>
                uploadPhotos(e, photos, setPhotos, setUploading, setError)
              }
              className="hidden"
            />
          </label>
          <span className="text-xs opacity-60">
            {photos.length}/{MAX_PHOTOS} optional · JPG, PNG or WebP (max 5 MB each)
          </span>
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        {photos.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {photos.map((url) => (
              <div
                key={url}
                className="relative aspect-square rounded-lg overflow-hidden border border-[#C9A24D]/25"
              >
                <img
                  src={url}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => {
                    setPhotos((prev) => prev.filter((item) => item !== url));
                    setError(null);
                  }}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 text-white text-xs flex items-center justify-center hover:bg-black"
                  aria-label="Remove photo"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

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
          Share a real travel story or log a hidden place with honest fares, local food notes, crowd updates, and up to 3 photos.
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
              Read in Story of the Week →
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
                onChange={(e) =>
                  setVibe(e.target.value as WeeklyStory["vibe"])
                }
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

          {/* Story Photos (Max 3) */}
          {renderPhotoPicker(
            storyPhotos,
            setStoryPhotos,
            uploadingStoryPhotos,
            setUploadingStoryPhotos,
            storyPhotoError,
            setStoryPhotoError
          )}

          <button
            type="submit"
            disabled={uploadingStoryPhotos}
            className="px-7 py-2.5 rounded-full text-sm font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition disabled:opacity-50"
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

            {/* Spot Photos (Max 3) */}
            {renderPhotoPicker(
              spotPhotos,
              setSpotPhotos,
              uploadingSpotPhotos,
              setUploadingSpotPhotos,
              spotPhotoError,
              setSpotPhotoError
            )}

            <button
              type="submit"
              disabled={uploadingSpotPhotos}
              className="px-7 py-2.5 rounded-full text-sm font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition disabled:opacity-50"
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
                  {spot.photos && spot.photos.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      {spot.photos.map((url) => (
                        <a
                          key={url}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <img
                            src={url}
                            alt={spot.placeName}
                            className="w-full h-28 object-cover rounded-lg border border-[#C9A24D]/20 hover:opacity-90 transition"
                          />
                        </a>
                      ))}
                    </div>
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