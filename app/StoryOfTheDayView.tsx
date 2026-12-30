"use client";

import { useEffect, useState } from "react";
import {
  getVisibleWeeklyStories,
  WEEKLY_STORIES,
  type WeeklyStory,
} from "@/lib/weeklyStories";

export default function StoryOfTheWeekView() {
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

  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      {/* Header badge */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-medium tracking-wide text-amber-700 dark:text-amber-300">
          Week {selectedStory.weekNumber} ·{" "}
          {isViewingCurrent ? "Story of the Week" : "From the Archive"}
        </span>

        {!isViewingCurrent && (
          <button
            type="button"
            onClick={() => setSelectedStory(current)}
            className="text-xs font-medium underline underline-offset-4 hover:opacity-80"
          >
            Back to this week&apos;s story
          </button>
        )}
      </div>

      {/* Main Story Card */}
      <article className="space-y-6">
        <header className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {selectedStory.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-600 dark:text-neutral-400">
            <span>{selectedStory.location}</span>
            <span>·</span>
            <span>{selectedStory.vibe}</span>
            <span>·</span>
            <span>{selectedStory.readTime}</span>
          </div>
          <p className="text-base italic text-neutral-700 dark:text-neutral-300">
            {selectedStory.excerpt}
          </p>
        </header>

        <div className="space-y-5 text-[17px] leading-relaxed text-neutral-800 dark:text-neutral-200">
          {selectedStory.content.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
      </article>

      {/* Previous Weeks Archive (only visible from Week 2 onward) */}
      {previous.length > 0 && (
        <div className="mt-12 border-t border-neutral-200 pt-6 dark:border-neutral-800">
          <button
            type="button"
            onClick={() => setShowArchive((prev) => !prev)}
            className="flex w-full items-center justify-between text-left text-sm font-semibold tracking-wide"
          >
            <span>Previous Weeks ({previous.length})</span>
            <span>{showArchive ? "Hide" : "Show"}</span>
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
                          ? "border-amber-500 bg-amber-500/10"
                          : "border-neutral-200 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-neutral-500 dark:text-neutral-400">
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
    </section>
  );
}