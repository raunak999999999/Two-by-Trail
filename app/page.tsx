"use client";

import { useState, useEffect } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";
import AuthView from "./AuthView";
import ConnectorView from "./ConnectorView";
import TravelPlannerView from "./TravelPlannerView";
import OffbeatPlacesView from "./OffbeatPlacesView";
import StoryOfTheDayView, { type CommunityStory } from "./StoryOfTheDayView";
import {
  getVisibleWeeklyStories,
  WEEKLY_STORIES,
  type WeeklyStory,
} from "@/lib/weeklyStories";
import AddExperienceView from "./AddExperienceView";
import SettingsView from "./SettingsView";

const navItems = [
  "Dashboard",
  "Connector",
  "Travel Planner",
  "Offbeat Places",
  "Story of the Week",
  "Add Your Experience",
  "Settings",
];

const PROTECTED_TABS = new Set([
  "Connector",
  "Add Your Experience",
  "Settings",
]);

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const [darkMode, setDarkMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [featuredStory, setFeaturedStory] = useState<WeeklyStory>(
    WEEKLY_STORIES[0]
  );
  const [communityStories, setCommunityStories] = useState<CommunityStory[]>(
    []
  );

  useEffect(() => {
    const resolvedCurrent = getVisibleWeeklyStories(Date.now()).current;
    const timer = window.setTimeout(() => {
      setFeaturedStory(resolvedCurrent);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        setShowAuthModal(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function loadCommunityStories() {
      const { data, error } = await supabase
        .from("stories")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const mapped: CommunityStory[] = data.map((row) => ({
          id: row.id,
          weekNumber: 0,
          title: row.title,
          author: row.author,
          authorId: row.author_id,
          location: row.location,
          vibe: row.vibe,
          readTime: row.read_time || "3 min read",
          date: row.date,
          excerpt: row.excerpt || "",
          content: Array.isArray(row.content) ? row.content : [],
          photos: Array.isArray(row.photos) ? row.photos : [],
        }));
        setCommunityStories(mapped);
      }
    }
    loadCommunityStories();
  }, []);

  const requireAuth = (action?: () => void) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (action) action();
  };

  const handleTabChange = (item: string) => {
    if (!user && PROTECTED_TABS.has(item)) {
      setShowAuthModal(true);
      return;
    }
    setActiveTab(item);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setActiveTab("Travel Planner");
  };

  const handlePublishStory = async (newStory: CommunityStory) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const { data, error } = await supabase
      .from("stories")
      .insert({
        author_id: user.id,
        author: newStory.author || user.email?.split("@")[0] || "Explorer",
        title: newStory.title,
        location: newStory.location,
        vibe: newStory.vibe,
        read_time: newStory.readTime || "3 min read",
        date: newStory.date || new Date().toLocaleDateString("en-IN"),
        excerpt: newStory.excerpt || newStory.content[0]?.slice(0, 140) || "",
        content: newStory.content,
        photos: newStory.photos || [],
      })
      .select()
      .single();

    if (!error && data) {
      const savedStory: CommunityStory = {
        id: data.id,
        weekNumber: 0,
        title: data.title,
        author: data.author,
        authorId: data.author_id,
        location: data.location,
        vibe: data.vibe,
        readTime: data.read_time || "3 min read",
        date: data.date,
        excerpt: data.excerpt || "",
        content: Array.isArray(data.content) ? data.content : [],
        photos: Array.isArray(data.photos) ? data.photos : [],
      };
      setCommunityStories((prev) => [savedStory, ...prev]);
    }

    setActiveTab("Story of the Week");
  };

  const handleDeleteStory = async (storyId: string) => {
    if (!user) return;

    const { error } = await supabase
      .from("stories")
      .delete()
      .eq("id", storyId)
      .eq("author_id", user.id);

    if (!error) {
      setCommunityStories((prev) => prev.filter((item) => item.id !== storyId));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setActiveTab("Dashboard");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#141716] text-[#C9A24D] font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-widest">
        Loading Two by Trail...
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex transition-colors duration-300 ${
        darkMode
          ? "bg-[#141716] text-[#F5F0E6]"
          : "bg-[#F5F0E6] text-[#18181B]"
      }`}
    >
      {/* Left Sidebar */}
      <aside
        className={`w-68 shrink-0 border-r flex flex-col justify-between p-6 transition-colors duration-300 ${
          darkMode
            ? "bg-[#181C1A] border-[#C9A24D]/20"
            : "bg-[#EFE8D8] border-[#065F46]/15"
        }`}
      >
        <div>
          {/* Brand Logo & Name Lockup */}
          <button
            onClick={() => setActiveTab("Dashboard")}
            className="w-full flex items-center gap-3.5 mb-9 pb-6 border-b border-[#C9A24D]/25 text-left group"
          >
            <div className="w-14 h-14 rounded-xl bg-[#F5F0E6] border border-[#C9A24D]/60 p-0.5 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition">
              <img
                src="/logo.png"
                alt="Two by Trail Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="block font-[family-name:var(--font-playfair)] font-bold text-lg tracking-wide leading-tight">
                Two by Trail
              </span>
              <span
                className={`block font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-[0.2em] mt-0.5 ${
                  darkMode ? "text-[#C9A24D]" : "text-[#065F46]"
                }`}
              >
                Feel the Vibe
              </span>
            </div>
          </button>

          {/* Navigation Menu */}
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = activeTab === item;
              return (
                <button
                  key={item}
                  onClick={() => handleTabChange(item)}
                  className={`text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition flex items-center justify-between ${
                    isActive
                      ? darkMode
                        ? "bg-[#065F46]/35 text-[#F5F0E6] border border-[#C9A24D]/40"
                        : "bg-[#065F46] text-[#F5F0E6] shadow-sm"
                      : darkMode
                      ? "text-[#F5F0E6]/70 hover:bg-white/5 hover:text-[#F5F0E6]"
                      : "text-[#18181B]/75 hover:bg-[#065F46]/10 hover:text-[#18181B]"
                  }`}
                >
                  <span>{item}</span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C9A24D]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Controls: Theme Switch & Sign In / Logout */}
        <div className="pt-5 border-t border-[#C9A24D]/20 flex flex-col gap-2">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-[family-name:var(--font-space-mono)] uppercase tracking-wider transition border ${
              darkMode
                ? "bg-[#141716] border-[#C9A24D]/25 hover:border-[#C9A24D]/60 text-[#C9A24D]"
                : "bg-[#F5F0E6] border-[#065F46]/25 hover:border-[#065F46]/60 text-[#065F46]"
            }`}
          >
            <span>{darkMode ? "Dusk Mode" : "Parchment"}</span>
            <span>{darkMode ? "Light →" : "Dark →"}</span>
          </button>

          {user ? (
            <button
              onClick={handleLogout}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                darkMode
                  ? "text-red-400/90 hover:bg-red-500/10"
                  : "text-red-700 hover:bg-red-500/10"
              }`}
            >
              Log out
            </button>
          ) : (
            <button
              onClick={() => setShowAuthModal(true)}
              className="w-full text-center px-3.5 py-2.5 rounded-lg text-sm font-semibold transition bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716]"
            >
              Sign in / Join free
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main
        className={`flex-1 relative flex flex-col items-center p-8 sm:p-14 overflow-y-auto ${
          activeTab === "Dashboard" ? "justify-center" : "justify-start"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            background: darkMode
              ? "radial-gradient(circle at 50% 20%, rgba(201,162,77,0.18), transparent 55%)"
              : "radial-gradient(circle at 50% 20%, rgba(6,95,70,0.12), transparent 55%)",
          }}
        />

        {activeTab === "Dashboard" ? (
          <div className="relative z-10 w-full max-w-4xl flex flex-col items-center text-center">
            <div className="mb-6 flex flex-col items-center">
              <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-2xl bg-[#F5F0E6] border border-[#C9A24D]/70 p-2 shadow-md mb-5">
                <img
                  src="/logo.png"
                  alt="Two by Trail Emblem"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#C9A24D]/60" />
                <span
                  className={`font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-[0.28em] ${
                    darkMode ? "text-[#C9A24D]" : "text-[#065F46]"
                  }`}
                >
                  Two by Trail
                </span>
                <span className="h-px w-8 bg-[#C9A24D]/60" />
              </div>
            </div>

            <h1 className="font-[family-name:var(--font-playfair)] text-4xl sm:text-6xl font-semibold tracking-tight mb-5">
              Welcome, Explorer.
            </h1>

            <p
              className={`text-lg sm:text-xl max-w-xl leading-relaxed mb-9 ${
                darkMode ? "text-[#F5F0E6]/75" : "text-[#18181B]/75"
              }`}
            >
              Plan the destination that matches your vibe — and travel together.
            </p>

            <form
              onSubmit={handleSearch}
              className={`w-full max-w-xl flex items-center p-1.5 rounded-full border mb-7 transition ${
                darkMode
                  ? "bg-[#181C1A] border-[#C9A24D]/35 focus-within:border-[#C9A24D]"
                  : "bg-white border-[#065F46]/25 focus-within:border-[#065F46] shadow-sm"
              }`}
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Where to next? (e.g., Spiti, Gokarna, Ziro...)"
                className="flex-1 bg-transparent px-5 py-2.5 text-sm outline-none placeholder:opacity-55"
              />
              <button
                type="submit"
                className="bg-[#065F46] hover:bg-[#047857] text-[#F5F0E6] font-medium text-sm px-6 py-2.5 rounded-full transition border border-[#C9A24D]/30"
              >
                Explore
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-3.5 mb-14">
              <button
                onClick={() => setActiveTab("Travel Planner")}
                className={`px-7 py-2.5 rounded-full text-sm font-semibold transition ${
                  darkMode
                    ? "bg-[#C9A24D] text-[#141716] hover:bg-[#d8b566]"
                    : "bg-[#18181B] text-[#F5F0E6] hover:bg-[#27272A]"
                }`}
              >
                Plan a Trip
              </button>
              <button
                onClick={() => handleTabChange("Connector")}
                className={`px-7 py-2.5 rounded-full text-sm font-semibold border transition ${
                  darkMode
                    ? "border-[#C9A24D]/45 text-[#F5F0E6] hover:bg-[#C9A24D]/10"
                    : "border-[#065F46]/40 text-[#065F46] hover:bg-[#065F46]/10"
                }`}
              >
                Who Matches Your Travel Vibe
              </button>
            </div>

            <div className="w-full grid sm:grid-cols-3 gap-5 text-left">
              <button
                onClick={() => setActiveTab("Offbeat Places")}
                className={`p-6 rounded-xl border transition text-left group ${
                  darkMode
                    ? "bg-[#181C1A]/90 border-[#C9A24D]/20 hover:border-[#C9A24D]/60"
                    : "bg-[#FAF7F0] border-[#065F46]/15 hover:border-[#065F46]/50 shadow-sm"
                }`}
              >
                <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D]">
                  01 · Offbeat Pick
                </span>
                <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mt-2 mb-2 group-hover:text-[#C9A24D] transition">
                  Kalap, Uttarakhand
                </h2>
                <p
                  className={`text-xs leading-relaxed ${
                    darkMode ? "text-[#F5F0E6]/65" : "text-[#18181B]/70"
                  }`}
                >
                  Quiet mountain village with gentle winter trails and zero tourist crowds.
                </p>
              </button>

              <button
                onClick={() => handleTabChange("Connector")}
                className={`p-6 rounded-xl border transition text-left group ${
                  darkMode
                    ? "bg-[#181C1A]/90 border-[#C9A24D]/20 hover:border-[#C9A24D]/60"
                    : "bg-[#FAF7F0] border-[#065F46]/15 hover:border-[#065F46]/50 shadow-sm"
                }`}
              >
                <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D]">
                  02 · Active Crew
                </span>
                <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mt-2 mb-2 group-hover:text-[#C9A24D] transition">
                  Gokarna Slow Week
                </h2>
                <p
                  className={`text-xs leading-relaxed ${
                    darkMode ? "text-[#F5F0E6]/65" : "text-[#18181B]/70"
                  }`}
                >
                  Jan 12–17 · 2 spots open · Budget backpacker &amp; sunset trails.
                </p>
              </button>

              <button
                onClick={() => setActiveTab("Story of the Week")}
                className={`p-6 rounded-xl border transition text-left group ${
                  darkMode
                    ? "bg-[#181C1A]/90 border-[#C9A24D]/20 hover:border-[#C9A24D]/60"
                    : "bg-[#FAF7F0] border-[#065F46]/15 hover:border-[#065F46]/50 shadow-sm"
                }`}
              >
                <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D]">
                  03 · Story of the Week
                </span>
                <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mt-2 mb-2 group-hover:text-[#C9A24D] transition">
                  {featuredStory.title}
                </h2>
                <p
                  className={`text-xs leading-relaxed line-clamp-2 ${
                    darkMode ? "text-[#F5F0E6]/65" : "text-[#18181B]/70"
                  }`}
                >
                  {featuredStory.excerpt}
                </p>
              </button>
            </div>
          </div>
        ) : activeTab === "Connector" && user ? (
          <ConnectorView darkMode={darkMode} user={user} />
        ) : activeTab === "Travel Planner" ? (
          <TravelPlannerView
            darkMode={darkMode}
            initialDestination={searchQuery}
            isLoggedIn={Boolean(user)}
            onRequireAuth={() => setShowAuthModal(true)}
          />
        ) : activeTab === "Offbeat Places" ? (
          <OffbeatPlacesView
            darkMode={darkMode}
            onOpenPlanner={(dest) => {
              setSearchQuery(dest);
              setActiveTab("Travel Planner");
            }}
            onOpenAddExperience={() =>
              requireAuth(() => setActiveTab("Add Your Experience"))
            }
          />
        ) : activeTab === "Story of the Week" ? (
          <StoryOfTheDayView
            darkMode={darkMode}
            communityStories={communityStories}
            currentUserId={user?.id}
            onDeleteStory={handleDeleteStory}
            onOpenAddExperience={() =>
              requireAuth(() => setActiveTab("Add Your Experience"))
            }
          />
        ) : activeTab === "Add Your Experience" && user ? (
          <AddExperienceView
            darkMode={darkMode}
            onPublishStory={handlePublishStory}
            onGoToStories={() => setActiveTab("Story of the Week")}
          />
        ) : user ? (
          <SettingsView
            darkMode={darkMode}
            user={user}
            onToggleTheme={() => setDarkMode(!darkMode)}
            onLogout={handleLogout}
          />
        ) : null}
      </main>

      {/* Soft-Gate Auth Modal */}
      {showAuthModal && !user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-[#C9A24D]/30 shadow-2xl">
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute right-3 top-3 z-20 rounded-full px-3 py-1 text-xs font-medium bg-black/60 text-[#F5F0E6] hover:bg-black transition"
            >
              ✕ Close
            </button>
            <AuthView darkMode={darkMode} />
          </div>
        </div>
      )}
    </div>
  );
}