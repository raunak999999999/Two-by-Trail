"use client";

export type AppNotification = {
  id: string;
  type: "message" | "story" | "system";
  title: string;
  body: string;
  link_tab: string;
  is_read: boolean;
  created_at: string;
};

const TYPE_LABELS: Record<AppNotification["type"], string> = {
  message: "Connector DM",
  story: "New Story",
  system: "System",
};

function formatDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "Just now" : d.toLocaleDateString("en-IN");
}

export default function NotificationsView({
  darkMode,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onOpenTab,
}: {
  darkMode: boolean;
  notifications: AppNotification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenTab: (tab: string) => void;
}) {
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <section className="relative z-10 w-full max-w-3xl mx-auto text-left">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-[#C9A24D]/20">
        <div>
          <span className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-[0.25em] text-[#C9A24D]">
            Inbox
          </span>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold mt-1">
            Notifications {unreadCount > 0 && `(${unreadCount})`}
          </h1>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="px-4 py-2 rounded-full text-xs font-semibold border border-[#C9A24D]/40 text-[#C9A24D] hover:bg-[#C9A24D]/10 transition"
          >
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div
          className={`p-8 rounded-xl border text-center ${
            darkMode
              ? "bg-[#181C1A]/90 border-[#C9A24D]/20"
              : "bg-[#FAF7F0] border-[#065F46]/15"
          }`}
        >
          <p className="font-[family-name:var(--font-playfair)] text-xl font-semibold">
            All caught up
          </p>
          <p className="text-sm opacity-75 mt-1.5">
            Connector messages and new community stories will show up here.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {notifications.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  if (!n.is_read) onMarkRead(n.id);
                  onOpenTab(n.link_tab || "Dashboard");
                }}
                className={`w-full text-left p-4 sm:p-5 rounded-xl border transition flex items-start justify-between gap-4 ${
                  n.is_read
                    ? darkMode
                      ? "bg-[#181C1A]/60 border-[#C9A24D]/15 opacity-75"
                      : "bg-[#FAF7F0]/70 border-[#065F46]/10 opacity-80"
                    : darkMode
                    ? "bg-[#181C1A] border-[#C9A24D]/50"
                    : "bg-white border-[#065F46]/35 shadow-sm"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] font-[family-name:var(--font-space-mono)] uppercase tracking-wider text-[#C9A24D]">
                    <span>{TYPE_LABELS[n.type] ?? "Update"}</span>
                    <span>·</span>
                    <span className="opacity-70">
                      {formatDate(n.created_at)}
                    </span>
                  </div>
                  <p className="font-semibold text-sm sm:text-base mt-1">
                    {n.title}
                  </p>
                  <p className="text-xs sm:text-sm opacity-80 mt-0.5 break-words">
                    {n.body}
                  </p>
                </div>
                {!n.is_read && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C9A24D] shrink-0 mt-1.5" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}