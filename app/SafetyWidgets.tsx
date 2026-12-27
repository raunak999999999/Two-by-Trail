"use client";

import { useState } from "react";
import { blockUser, reportUser } from "./lib/chatSafety";

/** 1. Verified Traveler Badge */
export function VerifiedBadge({
  isVerified,
  emailVerified,
}: {
  isVerified?: boolean;
  emailVerified?: boolean;
}) {
  if (!isVerified && !emailVerified) return null;

  return (
    <span
      title={isVerified ? "Identity / Social Verified Traveler" : "Email Verified"}
      className="inline-flex items-center gap-1 text-[10px] font-[family-name:var(--font-space-mono)] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#065F46]/30 text-[#C9A24D] border border-[#C9A24D]/40"
    >
      {isVerified ? "✓ Verified" : "Email Verified"}
    </span>
  );
}

/** 2. In-App Safety Reminder Banner (show at top of every new chat) */
export function ChatSafetyBanner() {
  return (
    <div className="mb-3 px-3.5 py-2.5 rounded-lg border border-[#C9A24D]/30 bg-[#C9A24D]/10 text-[11px] leading-relaxed">
      <span className="font-semibold text-[#C9A24D]">Safety first:</span>{" "}
      Meet in public places, never send money or deposits before meeting, and keep chats on Two by Trail until you&apos;re comfortable.
    </div>
  );
}

/** 3. Report & Block buttons inside a chat header */
export function ReportBlockActions({
  targetUserId,
  onBlocked,
}: {
  targetUserId: string;
  onBlocked?: () => void;
}) {
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleBlock = async () => {
    setBusy(true);
    const { error } = await blockUser(targetUserId);
    setBusy(false);
    if (error) {
      setStatus("Could not block user.");
    } else {
      setStatus("User blocked.");
      onBlocked?.();
    }
  };

  const handleReport = async () => {
    const reason = window.prompt(
      "Why are you reporting this profile? (e.g., Fake profile, spam, scam)"
    );
    if (!reason?.trim()) return;
    setBusy(true);
    const { error } = await reportUser(targetUserId, reason);
    setBusy(false);
    setStatus(error ? "Could not submit report." : "Reported. Thank you for keeping Two by Trail safe.");
  };

  return (
    <div className="flex items-center gap-2 text-[11px]">
      <button
        type="button"
        disabled={busy}
        onClick={handleReport}
        className="px-2.5 py-1 rounded-full border border-[#C9A24D]/30 hover:border-[#C9A24D] opacity-80 hover:opacity-100 transition"
      >
        Report
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={handleBlock}
        className="px-2.5 py-1 rounded-full border border-red-400/40 text-red-400 hover:bg-red-500/10 transition"
      >
        Block
      </button>
      {status && <span className="opacity-70">{status}</span>}
    </div>
  );
}