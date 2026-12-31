"use client";

const SECTIONS = [
  {
    num: "01",
    tab: "Travel Planner",
    title: "Travel Planner",
    desc: "Build a custom itinerary and field guide matched to your pace, budget, and vibe.Use polish with AI for better recommendations",
  },
  {
    num: "02",
    tab: "Connector",
    title: "Connector",
    desc: "Learn from explorers who have already visited the destination you want to visit — and if your travel vibe matches with someone, plan a trip together.",
  },
  {
    num: "03",
    tab: "Offbeat Places",
    title: "Offbeat Places",
    desc: "Browse 150 quiet, low-crowd destinations across India filtered by terrain and season.",
  },
  {
    num: "04",
    tab: "Story of the Week",
    title: "Story of the Week",
    desc: "Read weekly travel dispatches and real stories shared by the Two by Trail community.",
  },
  {
    num: "05",
    tab: "Add Your Experience",
    title: "Add Your Experience",
    desc: "Publish your own trail notes, photos, and hidden-spot tips for other explorers.",
  },
  {
    num: "06",
    tab: "Notifications",
    title: "Notifications",
    desc: "Get live alerts whenever someone messages you in Connector or posts a new story.",
  },
  {
    num: "07",
    tab: "Settings",
    title: "Settings",
    desc: "Manage your profile, theme, places covered, feedback, and account controls.",
  },
];

export default function WelcomeTourModal({
  darkMode,
  onClose,
  onSelectTab,
}: {
  darkMode: boolean;
  onClose: () => void;
  onSelectTab: (tab: string) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div
        className={`w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          darkMode
            ? "bg-[#181C1A] border-[#C9A24D]/35 text-[#F5F0E6]"
            : "bg-[#FAF7F0] border-[#065F46]/25 text-[#18181B]"
        }`}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#C9A24D]/20 flex items-start justify-between gap-4">
          <div>
            <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-[0.25em] text-[#C9A24D]">
              Quick Overview
            </span>
            <h2 className="font-[family-name:var(--font-playfair)] text-2xl sm:text-3xl font-semibold mt-1">
              Welcome to Two by Trail
            </h2>
            <p className="text-xs sm:text-sm opacity-75 mt-1">
              Here&apos;s what each section does. Tap any card to jump right in.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs px-2.5 py-1 rounded-md border border-[#C9A24D]/30 opacity-75 hover:opacity-100 shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Section Cards */}
        <div className="p-5 sm:p-6 overflow-y-auto grid sm:grid-cols-2 gap-3">
          {SECTIONS.map((s) => (
            <button
              key={s.tab}
              type="button"
              onClick={() => {
                onClose();
                onSelectTab(s.tab);
              }}
              className={`text-left p-4 rounded-xl border transition group ${
                darkMode
                  ? "bg-[#141716]/90 border-[#C9A24D]/20 hover:border-[#C9A24D]/60"
                  : "bg-white border-[#065F46]/15 hover:border-[#065F46]/50"
              }`}
            >
              <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D]">
                {s.num}
              </span>
              <h3 className="font-[family-name:var(--font-playfair)] text-lg font-semibold mt-0.5 group-hover:text-[#C9A24D] transition">
                {s.title}
              </h3>
              <p className="text-xs opacity-75 leading-relaxed mt-1">
                {s.desc}
              </p>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#C9A24D]/20 flex items-center justify-between gap-3">
          <span className="text-[11px] opacity-60">
            You can reopen this anytime from the sidebar.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-full text-xs font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition shrink-0"
          >
            Start Exploring →
          </button>
        </div>
      </div>
    </div>
  );
}