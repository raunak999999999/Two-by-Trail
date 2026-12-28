"use client";

import { useState } from "react";

export type FieldStory = {
  id: string;
  title: string;
  author: string;
  location: string;
  date: string;
  readTime: string;
  vibe: string;
  excerpt: string;
  content: string[];
  likes: number;
};

export const INITIAL_STORIES: FieldStory[] = [
  {
    id: "konkan-train",
    title: "48 Hours on a Konkan Train",
    author: "Two by Trail",
    location: "Ratnagiri → Gokarna → Hampi",
    date: "Featured Today",
    readTime: "4 min read",
    vibe: "Train Journeys",
    excerpt:
      "How three solo travelers met over evening chai in a sleeper coach, ditched their fixed plans, and rerouted to the boulder hills of Hampi.",
    content: [
      "The Matsyagandha Express rolled out of Mumbai in light drizzle. By the time we crossed Panvel, the windows were open, the air smelled of wet red earth, and the three of us on side-lower berths were already trading thermos chai and route notes.",
      "None of us had a tight itinerary. One was headed to Gokarna for a week of quiet reading, another was chasing uncrowded monsoon waterfalls, and I just wanted to stay off tourist buses. Somewhere past Ratnagiri, someone pulled out a crumpled notebook of offbeat stops along the Tungabhadra river.",
      "We got off at Gokarna for two slow sunsets on the southern cliffs, then hopped an overnight local bus inland to Anegundi across the river from Hampi. No hotel bookings, no rush — just bicycle loops through paddy fields, ₹30 filter coffee, and three strangers who ended the week planning Spiti together.",
    ],
    likes: 24,
  },
  {
    id: "kalap-winter",
    title: "The Night the Power Went Out in Kalap",
    author: "Two by Trail",
    location: "Kalap, Uttarakhand",
    date: "2 days ago",
    readTime: "3 min read",
    vibe: "No Crowds",
    excerpt:
      "No phone signal, a wood-fired bukhari, and the clearest Milky Way I have ever seen from a carved deodar balcony.",
    content: [
      "It started snowing around 4 PM — quiet, heavy flakes that muffled even the sound of the Tons River far below. By sunset, the village transformer tripped, and every homestay switched to brass lanterns and warm wood stoves.",
      "Our host served hot mandua rotis with homemade ghee and smoky chainsoo dal. Instead of scrolling on phones, five travelers and two village elders sat around the kitchen fire swapping stories about old shepherd trails over the ridge.",
      "At 10 PM I stepped onto the wooden porch. Without a single streetlight for miles, the sky looked close enough to touch. Sometimes the best part of an offbeat trail is what stops working.",
    ],
    likes: 19,
  },
  {
    id: "ziro-mist",
    title: "Cycling Through Dawn Mist in Ziro",
    author: "Two by Trail",
    location: "Hong Village, Arunachal Pradesh",
    date: "5 days ago",
    readTime: "3 min read",
    vibe: "Slow Travel",
    excerpt:
      "Renting a creaky single-speed bicycle at 5:30 AM turned out to be the best ₹200 I spent in the Northeast.",
    content: [
      "Ziro wakes up softly. At 5:30 AM the pine ridges were wrapped in low mist, and the wet-rice terraces looked like mirrors reflecting the pale orange sky.",
      "I rode slowly along the narrow bunds around Hong and Hari villages, stopping every twenty minutes just to listen to wind moving through bamboo groves. An Apatani grandmother invited me in for warm millet porridge and bamboo-shoot pickle before I even knew the name of the lane.",
      "If you ever visit Ziro, skip the rush to tick off viewpoints. Pick one quiet morning, rent a bicycle, and let the valley set your pace.",
    ],
    likes: 15,
  },
];

export default function StoryOfTheDayView({
  darkMode,
  stories,
  onOpenAddExperience,
  isLoggedIn = false,
  onRequireAuth,
}: {
  darkMode: boolean;
  stories: FieldStory[];
  onOpenAddExperience: () => void;
  isLoggedIn?: boolean;
  onRequireAuth?: () => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(stories[0]?.id || "");
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  const activeStory =
    stories.find((s) => s.id === selectedId) || stories[0] || null;

  const triggerAuth = () => {
    if (onRequireAuth) {
      onRequireAuth();
    } else {
      onOpenAddExperience();
    }
  };

  const toggleLike = (id: string) => {
    if (!isLoggedIn) {
      triggerAuth();
      return;
    }
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSave = (id: string) => {
    if (!isLoggedIn) {
      triggerAuth();
      return;
    }
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const cardClass = darkMode
    ? "bg-[#181C1A]/90 border-[#C9A24D]/20"
    : "bg-[#FAF7F0] border-[#065F46]/15 shadow-sm";

  const visibleParagraphs = activeStory
    ? isLoggedIn
      ? activeStory.content
      : activeStory.content.slice(
          0,
          Math.max(1, Math.ceil(activeStory.content.length / 2))
        )
    : [];

  const hasMoreContent =
    Boolean(activeStory) &&
    !isLoggedIn &&
    activeStory!.content.length > visibleParagraphs.length;

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto text-left">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-5 border-b border-[#C9A24D]/20">
        <div>
          <span className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-[0.25em] text-[#C9A24D]">
            Story of the Day
          </span>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-semibold mt-1">
            Field Dispatches &amp; Trail Journals
          </h1>
          <p className="text-sm opacity-70 mt-1.5">
            Real moments from independent explorers — unhurried routes, unexpected detours, and honest trail notes.
          </p>
        </div>

        <button
          onClick={onOpenAddExperience}
          className="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition shrink-0 self-start sm:self-auto"
        >
          + Write Your Story
        </button>
      </div>

      {activeStory && (
        <article className={`p-7 sm:p-10 rounded-xl border mb-9 ${cardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest px-3 py-1 rounded-full bg-[#065F46] text-[#F5F0E6] border border-[#C9A24D]/40">
                {activeStory.date}
              </span>
              <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-wider text-[#C9A24D]">
                {activeStory.vibe} · {activeStory.readTime}
              </span>
            </div>
            <span className="text-xs opacity-65">{activeStory.location}</span>
          </div>

          <h2 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-semibold leading-tight mb-3">
            {activeStory.title}
          </h2>

          <p className="text-xs font-[family-name:var(--font-space-mono)] uppercase tracking-wider opacity-65 mb-6 pb-5 border-b border-[#C9A24D]/15">
            By {activeStory.author}
          </p>

          <div className="space-y-4 text-sm sm:text-base leading-relaxed opacity-90">
            {visibleParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}

            {hasMoreContent && (
              <div className="relative pt-2">
                <p className="blur-[3px] select-none opacity-60 pointer-events-none">
                  {activeStory.content[visibleParagraphs.length]}
                </p>
                <div
                  className={`absolute inset-0 flex flex-col items-center justify-center rounded-xl border p-5 text-center ${
                    darkMode
                      ? "bg-[#141716]/90 border-[#C9A24D]/35"
                      : "bg-[#FAF7F0]/95 border-[#065F46]/25"
                  }`}
                >
                  <p className="font-[family-name:var(--font-playfair)] text-lg font-semibold mb-1">
                    Read the rest of this dispatch
                  </p>
                  <p className="text-xs opacity-75 mb-4">
                    Sign in free to unlock the full story, appreciate notes, and bookmark trails.
                  </p>
                  <button
                    onClick={triggerAuth}
                    className="px-5 py-2 rounded-full text-xs font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition"
                  >
                    Sign in to continue
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-8 pt-5 border-t border-[#C9A24D]/15">
            <button
              onClick={() => toggleLike(activeStory.id)}
              className={`px-5 py-2 rounded-full text-xs font-semibold border transition ${
                likedIds.includes(activeStory.id)
                  ? "bg-[#065F46] text-[#F5F0E6] border-[#C9A24D]"
                  : darkMode
                  ? "border-[#C9A24D]/30 hover:border-[#C9A24D]"
                  : "border-[#065F46]/30 hover:border-[#065F46]"
              }`}
            >
              ★ Appreciate (
              {activeStory.likes + (likedIds.includes(activeStory.id) ? 1 : 0)})
            </button>

            <button
              onClick={() => toggleSave(activeStory.id)}
              className={`px-5 py-2 rounded-full text-xs font-semibold border transition ${
                savedIds.includes(activeStory.id)
                  ? "bg-[#C9A24D] text-[#141716] border-[#C9A24D]"
                  : darkMode
                  ? "border-[#C9A24D]/30 hover:border-[#C9A24D]"
                  : "border-[#065F46]/30 hover:border-[#065F46]"
              }`}
            >
              {savedIds.includes(activeStory.id) ? "✓ Bookmarked" : "Bookmark"}
            </button>
          </div>
        </article>
      )}

      <div>
        <h3 className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-widest text-[#C9A24D] mb-4">
          More Field Stories ({stories.length})
        </h3>
        <div className="grid md:grid-cols-3 gap-5">
          {stories.map((story) => {
            const isActive = activeStory?.id === story.id;
            return (
              <button
                key={story.id}
                onClick={() => setSelectedId(story.id)}
                className={`p-5 rounded-xl border text-left transition flex flex-col justify-between ${cardClass} ${
                  isActive
                    ? "border-[#C9A24D] ring-1 ring-[#C9A24D]/40"
                    : "hover:border-[#C9A24D]/55"
                }`}
              >
                <div>
                  <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D]">
                    {story.vibe} · {story.readTime}
                  </span>
                  <h4 className="font-[family-name:var(--font-playfair)] text-lg font-semibold mt-1.5 mb-2">
                    {story.title}
                  </h4>
                  <p className="text-xs opacity-75 leading-relaxed line-clamp-3">
                    {story.excerpt}
                  </p>
                </div>
                <div className="text-[11px] opacity-60 mt-4 pt-3 border-t border-[#C9A24D]/15">
                  {story.author} · {story.location}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}