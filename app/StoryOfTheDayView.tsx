"use client";

import { useEffect, useState } from "react";
import {
  getVisibleWeeklyStories,
  WEEKLY_STORIES,
  type WeeklyStory,
} from "@/lib/weeklyStories";

export type CommunityStory = WeeklyStory & {
  author?: string;
  authorId?: string;
  date?: string;
  likes?: number;
  photos?: string[];
};

export default function StoryOfTheWeekView({
  darkMode = true,
  communityStories = [],
  currentUserId,
  onDeleteStory,
  onOpenAddExperience,
}: {
  darkMode?: boolean;
  communityStories?: CommunityStory[];
  currentUserId?: string;
  onDeleteStory?: (storyId: string) => void;
  onOpenAddExperience?: () => void;
}) {
  const [mode, setMode] = useState<"weekly" | "community">("weekly");
  const [visibleStories, setVisibleStories] = useState<{
    current: WeeklyStory;
    previous: WeeklyStory[];
  }>({
    current: WEEKLY_STORIES[0],
    previous: [],
  });
  const [selectedStory, setSelectedStory] = useState<WeeklyStory>(
    WEEKLY_STORIES[0]
  );
  const [showArchive, setShowArchive] = useState(false);

  useEffect(() => {
    const resolved = getVisibleWeeklyStories(Date.now());
    const timer = window.setTimeout(() => {
      setVisibleStories(resolved);
      setSelectedStory(resolved.current);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const { current, previous } = visibleStories;
  const isViewingCurrent = selectedStory.id === current.id;

  const canDelete = (story: CommunityStory) => {
    if (!onDeleteStory || !currentUserId) return false;
    return story.authorId === currentUserId;
  };

  return (
    <section
      className={`relative z-10 mx-auto w-full max-w-3xl px-4 py-10 text-left ${
        darkMode ? "text-[#F5F0E6]" : "text-[#18181B]"
      }`}
    >
      {/* Mode Switcher */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#C9A24D]/20 pb-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setMode("weekly")}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              mode === "weekly"
                ? "border-[#C9A24D] bg-[#065F46] text-[#F5F0E6]"
                : darkMode
                ? "border-[#C9A24D]/25 text-[#F5F0E6]/75 hover:text-[#F5F0E6]"
                : "border-[#065F46]/25 text-[#18181B]/75 hover:text-[#18181B]"
            }`}
          >
            Story of the Week
          </button>
          <button
            type="button"
            onClick={() => setMode("community")}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              mode === "community"
                ? "border-[#C9A24D] bg-[#065F46] text-[#F5F0E6]"
                : darkMode
                ? "border-[#C9A24D]/25 text-[#F5F0E6]/75 hover:text-[#F5F0E6]"
                : "border-[#065F46]/25 text-[#18181B]/75 hover:text-[#18181B]"
            }`}
          >
            Community Stories ({communityStories.length})
          </button>
        </div>

        {onOpenAddExperience && (
          <button
            type="button"
            onClick={onOpenAddExperience}
            className="text-xs font-semibold text-[#C9A24D] hover:underline"
          >
            + Share a Story
          </button>
        )}
      </div>

      {mode === "weekly" ? (
        <>
          {/* Header badge */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium tracking-wide ${
                darkMode
                  ? "border-[#C9A24D]/40 bg-[#C9A24D]/15 text-[#C9A24D]"
                  : "border-[#065F46]/30 bg-[#065F46]/10 text-[#065F46]"
              }`}
            >
              Week {selectedStory.weekNumber} ·{" "}
              {isViewingCurrent ? "Story of the Week" : "From the Archive"}
            </span>

            {!isViewingCurrent && (
              <button
                type="button"
                onClick={() => setSelectedStory(current)}
                className={`text-xs font-medium underline underline-offset-4 hover:opacity-80 ${
                  darkMode ? "text-[#C9A24D]" : "text-[#065F46]"
                }`}
              >
                Back to this week&apos;s story
              </button>
            )}
          </div>

          {/* Main Story Card */}
          <article className="space-y-6">
            <header className="space-y-3">
              <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold tracking-tight sm:text-4xl">
                {selectedStory.title}
              </h1>
              <div
                className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm ${
                  darkMode ? "text-[#F5F0E6]/70" : "text-[#18181B]/70"
                }`}
              >
                <span>{selectedStory.location}</span>
                <span>·</span>
                <span>{selectedStory.vibe}</span>
                <span>·</span>
                <span>{selectedStory.readTime}</span>
              </div>
              <p
                className={`text-base italic ${
                  darkMode ? "text-[#F5F0E6]/85" : "text-[#18181B]/80"
                }`}
              >
                {selectedStory.excerpt}
              </p>
            </header>

            <div
              className={`space-y-5 text-[17px] leading-relaxed ${
                darkMode ? "text-[#F5F0E6]/90" : "text-[#18181B]/90"
              }`}
            >
              {selectedStory.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </article>

          {/* Previous Weeks Archive (only visible from Week 2 onward) */}
          {previous.length > 0 && (
            <div
              className={`mt-12 border-t pt-6 ${
                darkMode ? "border-[#C9A24D]/25" : "border-[#065F46]/20"
              }`}
            >
              <button
                type="button"
                onClick={() => setShowArchive((prev) => !prev)}
                className="flex w-full items-center justify-between text-left text-sm font-semibold tracking-wide"
              >
                <span>Previous Weeks ({previous.length})</span>
                <span className={darkMode ? "text-[#C9A24D]" : "text-[#065F46]"}>
                  {showArchive ? "Hide" : "Show"}
                </span>
              </button>

              {showArchive && (
                <ul className="mt-4 space-y-3">
                  {previous.map((story) => {
                    const active = story.id === selectedStory.id;
                    return (
                      <li key={story.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStory(story);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className={`w-full rounded-lg border px-4 py-3 text-left transition ${
                            active
                              ? darkMode
                                ? "border-[#C9A24D] bg-[#C9A24D]/15"
                                : "border-[#065F46] bg-[#065F46]/10"
                              : darkMode
                              ? "border-[#C9A24D]/20 hover:bg-white/5"
                              : "border-[#065F46]/15 hover:bg-[#065F46]/5"
                          }`}
                        >
                          <div
                            className={`flex items-center justify-between gap-2 text-xs ${
                              darkMode
                                ? "text-[#F5F0E6]/65"
                                : "text-[#18181B]/65"
                            }`}
                          >
                            <span>Week {story.weekNumber}</span>
                            <span>{story.location}</span>
                          </div>
                          <p className="mt-1 font-medium">{story.title}</p>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </>
      ) : communityStories.length === 0 ? (
        <div
          className={`rounded-xl border p-8 text-center ${
            darkMode
              ? "border-[#C9A24D]/20 bg-[#181C1A]/80"
              : "border-[#065F46]/15 bg-[#FAF7F0]"
          }`}
        >
          <p className="font-[family-name:var(--font-playfair)] text-xl font-semibold">
            No community stories yet
          </p>
          <p className="mt-2 text-sm opacity-75">
            Field notes submitted by explorers will appear here for everyone to
            read, and you can delete your own posts anytime.
          </p>
          {onOpenAddExperience && (
            <button
              type="button"
              onClick={onOpenAddExperience}
              className="mt-5 rounded-full bg-[#C9A24D] px-6 py-2 text-xs font-semibold text-[#141716] hover:bg-[#d8b566]"
            >
              Write the First Story
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {communityStories.map((story) => (
            <article
              key={story.id}
              className={`space-y-4 rounded-xl border p-6 ${
                darkMode
                  ? "border-[#C9A24D]/20 bg-[#181C1A]/90"
                  : "border-[#065F46]/15 bg-[#FAF7F0] shadow-sm"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D]">
                    {story.vibe} · {story.readTime}
                  </span>
                  <h2 className="mt-1 font-[family-name:var(--font-playfair)] text-2xl font-semibold">
                    {story.title}
                  </h2>
                  <p className="mt-1 text-xs opacity-70">
                    By {story.author || "Explorer"} · {story.location}
                    {story.date ? ` · ${story.date}` : ""}
                  </p>
                </div>

                {canDelete(story) && (
                  <button
                    type="button"
                    onClick={() => onDeleteStory?.(story.id)}
                    className="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-medium text-red-400 transition hover:bg-red-500/10"
                  >
                    Delete Story
                  </button>
                )}
              </div>

              <div className="space-y-3 text-[15px] leading-relaxed opacity-90">
                {story.content.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {story.photos && story.photos.length > 0 && (
                <div className="grid grid-cols-3 gap-3 pt-2">
                  {story.photos.map((url) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={url}
                        alt={story.title}
                        className="h-32 w-full rounded-lg border border-[#C9A24D]/25 object-cover hover:opacity-90"
                      />
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}