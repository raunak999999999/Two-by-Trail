"use client";

import { useState, useEffect, useRef } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";
import {
  VerifiedBadge,
  ChatSafetyBanner,
  ReportBlockActions,
} from "./SafetyWidgets";
import {
  sendChatRequest,
  respondToChatRequest,
  hasSuspiciousFirstMessage,
} from "./lib/chatSafety";

const ALL_VIBES = [
  "Offbeat Places",
  "Nature Trails",
  "No Crowds",
  "Slow Travel",
  "Mountain Treks",
  "Local Food",
  "Train Journeys",
  "Stargazing",
  "Solo Friendly",
  "Budget Backpacking",
  "Homestays & Hostels",
  "Spiritual & Calm",
  "Wildlife & Birding",
  "Photography & Sunsets",
  "Heritage & Culture",
  "Road Trips",
  "Monsoon Escapes",
  "Snow & Winter",
  "Workation",
  "Eco & Sustainable",
];

type Profile = {
  id: string;
  name: string;
  display_name?: string;
  city: string;
  bio: string;
  interests: string[];
  upcoming: string;
  covered: string[];
  avatar_url?: string | null;
  is_verified?: boolean;
  email_verified?: boolean;
  is_hidden?: boolean;
};

type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
};

type ChatRequest = {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: "pending" | "accepted" | "declined";
  intro_message: string | null;
  created_at: string;
};

export default function ConnectorView({
  darkMode,
  user,
}: {
  darkMode: boolean;
  user: User;
}) {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [chatRequests, setChatRequests] = useState<ChatRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [myVibes, setMyVibes] = useState<string[]>([]);
  const [customVibe, setCustomVibe] = useState("");
  const [myUpcoming, setMyUpcoming] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const [chatWith, setChatWith] = useState<Profile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [introDraft, setIntroDraft] = useState("");
  const [requestNotice, setRequestNotice] = useState<string | null>(null);

  const chatBoxRef = useRef<HTMLDivElement | null>(null);

  const fetchConnectorData = async () => {
    setLoading(true);
    const [profilesRes, blocksRes, reqsRes] = await Promise.all([
      supabase.from("profiles").select("*"),
      supabase
        .from("blocks")
        .select("blocked_id")
        .eq("blocker_id", user.id),
      supabase
        .from("chat_requests")
        .select("*")
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`),
    ]);

    const myBlocked = (blocksRes.data || []).map(
      (b: { blocked_id: string }) => b.blocked_id
    );
    setBlockedIds(myBlocked);
    setChatRequests((reqsRes.data || []) as ChatRequest[]);

    if (profilesRes.data) {
      const list = profilesRes.data as Profile[];
      const mine = list.find((p) => p.id === user.id);
      if (mine) {
        setMyVibes(mine.interests || []);
        setMyUpcoming(mine.upcoming || "");
      }
      setProfiles(
        list.filter(
          (p) =>
            p.id !== user.id &&
            !p.is_hidden &&
            !myBlocked.includes(p.id)
        )
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchConnectorData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  // Helper: find chat request between current user and another explorer
  const getRequestWith = (otherId: string) =>
    chatRequests.find(
      (r) =>
        (r.sender_id === user.id && r.receiver_id === otherId) ||
        (r.sender_id === otherId && r.receiver_id === user.id)
    );

  useEffect(() => {
    if (!chatWith) {
      setMessages([]);
      return;
    }
    const req = getRequestWith(chatWith.id);
    if (req?.status !== "accepted") {
      setMessages([]);
      return;
    }

    let cancelled = false;

    const loadMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .or(
          `and(sender_id.eq.${user.id},receiver_id.eq.${chatWith.id}),and(sender_id.eq.${chatWith.id},receiver_id.eq.${user.id})`
        )
        .order("created_at", { ascending: true });
      if (!cancelled && data) {
        setMessages(data as Message[]);
      }
    };
    loadMessages();

    const channel = supabase
      .channel(`dm:${[user.id, chatWith.id].sort().join(":")}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `receiver_id=eq.${user.id}`,
        },
        (payload) => {
          const incoming = payload.new as Message;
          if (incoming.sender_id !== chatWith.id) return;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `sender_id=eq.${user.id}`,
        },
        (payload) => {
          const outgoing = payload.new as Message;
          if (outgoing.receiver_id !== chatWith.id) return;
          setMessages((prev) =>
            prev.some((m) => m.id === outgoing.id) ? prev : [...prev, outgoing]
          );
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatWith?.id, user.id, chatRequests]);

  useEffect(() => {
    if (!chatBoxRef.current) return;
    chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
  }, [messages.length, chatWith?.id]);

  const toggleVibe = (vibe: string) => {
    setMyVibes((prev) =>
      prev.includes(vibe) ? prev.filter((v) => v !== vibe) : [...prev, vibe]
    );
  };

  const handleAddCustomVibe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customVibe.trim();
    if (!trimmed) return;

    const exists = myVibes.some(
      (v) => v.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      setMyVibes((prev) => [...prev, trimmed]);
    }
    setCustomVibe("");
  };

  const saveMyConnectorProfile = async () => {
    setSavingProfile(true);
    setSaveNotice(null);

    const displayName = user.user_metadata?.name || "Explorer";
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      name: displayName,
      display_name: displayName,
      interests: myVibes,
      upcoming: myUpcoming.trim(),
      email_verified: Boolean(user.email_confirmed_at),
    });

    setSavingProfile(false);
    if (error) {
      setSaveNotice(`Could not save: ${error.message}`);
    } else {
      setSaveNotice("Vibe updated!");
      setTimeout(() => setSaveNotice(null), 2500);
    }
  };

  const handleSendChatRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatWith || !introDraft.trim()) return;
    setRequestNotice(null);

    if (hasSuspiciousFirstMessage(introDraft)) {
      setRequestNotice(
        "For safety, links, phone numbers, and payment details are not allowed in your first message."
      );
      return;
    }

    try {
      const { error } = await sendChatRequest(chatWith.id, introDraft);
      if (error) {
        setRequestNotice(error.message);
      } else {
        setIntroDraft("");
        setRequestNotice("Chat request sent! You can message once they accept.");
        await fetchConnectorData();
      }
    } catch (err: unknown) {
      setRequestNotice(
        err instanceof Error ? err.message : "Could not send request."
      );
    }
  };

  const handleRespondRequest = async (
    requestId: string,
    status: "accepted" | "declined"
  ) => {
    await respondToChatRequest(requestId, status);
    await fetchConnectorData();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !chatWith) return;
    const { data } = await supabase
      .from("messages")
      .insert({
        sender_id: user.id,
        receiver_id: chatWith.id,
        content: draft.trim(),
      })
      .select()
      .single();

    if (data) {
      const sent = data as Message;
      setMessages((prev) =>
        prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]
      );
      setDraft("");
    }
  };

  const getMatchScore = (person: Profile) => {
    let score = 0;

    // Shared vibe tags (+20 each)
    const sharedCount = (person.interests || []).filter((v) =>
      myVibes.includes(v)
    ).length;
    score += sharedCount * 20;

    // Upcoming trip keyword overlap (+40)
    const myWords = myUpcoming
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3);
    const theirTrip = (person.upcoming || "").toLowerCase();
    if (myWords.some((word) => theirTrip.includes(word))) {
      score += 40;
    }

    // Completeness & verification tie-breakers
    if (person.bio?.trim()) score += 5;
    if (person.upcoming?.trim()) score += 5;
    if (person.is_verified || person.email_verified) score += 5;

    return score;
  };

  const cardClass = darkMode
    ? "bg-[#181C1A]/90 border-[#C9A24D]/20"
    : "bg-[#FAF7F0] border-[#065F46]/15 shadow-sm";

  const inputClass = darkMode
    ? "bg-[#141716] border-[#C9A24D]/30 focus:border-[#C9A24D] text-[#F5F0E6]"
    : "bg-white border-[#065F46]/25 focus:border-[#065F46] text-[#18181B]";

  const activeRequest = chatWith ? getRequestWith(chatWith.id) : undefined;
  const visibleProfiles = profiles
    .filter((p) => !blockedIds.includes(p.id))
    .sort((a, b) => getMatchScore(b) - getMatchScore(a));

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto text-left">
      <div className="mb-7 pb-5 border-b border-[#C9A24D]/20">
        <span className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-[0.25em] text-[#C9A24D]">
          Connector
        </span>
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl sm:text-4xl font-semibold mt-1">
          Find Your Travel Vibe
        </h1>
        <p className="text-sm opacity-70 mt-1.5">
          Set your travel style and upcoming trip — only real, signed-up explorers appear here.
        </p>
      </div>

      {/* Your Travel Vibe Bar */}
      <div className={`p-6 rounded-xl border mb-8 space-y-4 ${cardClass}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-[family-name:var(--font-space-mono)] text-[11px] uppercase tracking-widest text-[#C9A24D]">
            Your Travel Vibe &amp; Next Trip
          </span>
          <div className="flex items-center gap-3">
            {saveNotice && (
              <span className="text-xs text-[#C9A24D]">{saveNotice}</span>
            )}
            <button
              onClick={saveMyConnectorProfile}
              disabled={savingProfile}
              className="px-5 py-1.5 rounded-full text-xs font-semibold bg-[#C9A24D] hover:bg-[#d8b566] text-[#141716] transition"
            >
              {savingProfile ? "Saving..." : "Update My Vibe"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {Array.from(new Set([...ALL_VIBES, ...myVibes])).map((vibe) => {
            const active = myVibes.includes(vibe);
            return (
              <button
                key={vibe}
                type="button"
                onClick={() => toggleVibe(vibe)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                  active
                    ? "bg-[#065F46] text-[#F5F0E6] border-[#C9A24D]"
                    : darkMode
                    ? "border-[#C9A24D]/25 opacity-75 hover:opacity-100"
                    : "border-[#065F46]/25 opacity-75 hover:opacity-100"
                }`}
              >
                {active ? "✓ " : "+ "}
                {vibe}
              </button>
            );
          })}
        </div>

        {/* Add custom vibe manually */}
        <form onSubmit={handleAddCustomVibe} className="flex gap-2">
          <input
            type="text"
            value={customVibe}
            onChange={(e) => setCustomVibe(e.target.value)}
            placeholder="Add your own vibe (e.g., Chai & Books, Cycling...)"
            className={`flex-1 px-4 py-2 rounded-lg text-sm outline-none border ${inputClass}`}
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg text-xs font-semibold border border-[#C9A24D]/40 text-[#C9A24D] hover:bg-[#C9A24D]/10 transition"
          >
            + Add
          </button>
        </form>

        <input
          type="text"
          value={myUpcoming}
          onChange={(e) => setMyUpcoming(e.target.value)}
          placeholder="Your upcoming trip (e.g., Kalap in January, Spiti in June...)"
          className={`w-full px-4 py-2.5 rounded-lg text-sm outline-none border ${inputClass}`}
        />
      </div>

      {/* Live Chat / Safe First Contact Panel */}
      {chatWith && (
        <div className={`p-6 rounded-xl border mb-8 ${cardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4 border-b border-[#C9A24D]/15">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-[#C9A24D]/35 bg-[#065F46]/30 flex items-center justify-center shrink-0">
                {chatWith.avatar_url ? (
                  <img
                    src={chatWith.avatar_url}
                    alt={chatWith.name || chatWith.display_name || "Explorer"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-[family-name:var(--font-playfair)] text-sm font-semibold text-[#C9A24D]">
                    {(chatWith.name || chatWith.display_name || "E")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase tracking-widest text-[#C9A24D]">
                  Direct Message
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <h3 className="font-[family-name:var(--font-playfair)] text-xl font-semibold">
                    {chatWith.name || chatWith.display_name || "Explorer"}
                  </h3>
                  <VerifiedBadge
                    isVerified={chatWith.is_verified}
                    emailVerified={chatWith.email_verified}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ReportBlockActions
                targetUserId={chatWith.id}
                onBlocked={() => {
                  setBlockedIds((prev) => [...prev, chatWith.id]);
                  setChatWith(null);
                }}
              />
              <button
                onClick={() => {
                  setChatWith(null);
                  setRequestNotice(null);
                }}
                className="text-xs opacity-70 hover:opacity-100"
              >
                Close ×
              </button>
            </div>
          </div>

          <ChatSafetyBanner />

          {/* State 1: No request yet — Safe First Contact */}
          {!activeRequest && (
            <form onSubmit={handleSendChatRequest} className="space-y-3">
              <p className="text-xs opacity-75">
                Send a short intro request. Full messaging unlocks once{" "}
                {chatWith.name || chatWith.display_name || "this explorer"} accepts.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={introDraft}
                  onChange={(e) => setIntroDraft(e.target.value)}
                  placeholder={`Introduce yourself to ${chatWith.name || chatWith.display_name || "Explorer"}...`}
                  className={`flex-1 px-4 py-2 rounded-full text-sm outline-none border ${inputClass}`}
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-xs font-semibold bg-[#C9A24D] text-[#141716]"
                >
                  Send Request
                </button>
              </div>
              {requestNotice && (
                <p className="text-xs text-[#C9A24D]">{requestNotice}</p>
              )}
            </form>
          )}

          {/* State 2: Pending request */}
          {activeRequest?.status === "pending" &&
            (activeRequest.sender_id === user.id ? (
              <p className="text-xs opacity-75 py-2">
                Request sent — waiting for {chatWith.name || chatWith.display_name || "this explorer"} to accept.
              </p>
            ) : (
              <div className="space-y-3 py-2">
                <p className="text-sm">
                  <span className="font-semibold">
                    {chatWith.name || chatWith.display_name || "Explorer"}
                  </span>{" "}
                  wants to connect:
                </p>
                {activeRequest.intro_message && (
                  <p className="text-xs italic opacity-80 px-3 py-2 rounded-lg border border-[#C9A24D]/20">
                    &ldquo;{activeRequest.intro_message}&rdquo;
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      handleRespondRequest(activeRequest.id, "accepted")
                    }
                    className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#065F46] text-[#F5F0E6] border border-[#C9A24D]/40"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() =>
                      handleRespondRequest(activeRequest.id, "declined")
                    }
                    className="px-4 py-1.5 rounded-full text-xs border border-red-400/40 text-red-400"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}

          {/* State 3: Declined */}
          {activeRequest?.status === "declined" && (
            <p className="text-xs opacity-65 py-2">
              This chat request was declined.
            </p>
          )}

          {/* State 4: Accepted — Full Live Chat */}
          {activeRequest?.status === "accepted" && (
            <>
              <div
                ref={chatBoxRef}
                className="space-y-2.5 max-h-60 overflow-y-auto mb-4 pr-1"
              >
                {messages.length === 0 ? (
                  <p className="text-xs opacity-60">
                    Request accepted! Say hi and share your route.
                  </p>
                ) : (
                  messages.map((m) => {
                    const isMine = m.sender_id === user.id;
                    return (
                      <div
                        key={m.id}
                        className={`p-3 rounded-lg text-sm max-w-[80%] ${
                          isMine
                            ? "ml-auto bg-[#065F46] text-[#F5F0E6]"
                            : darkMode
                            ? "bg-[#141716] border border-[#C9A24D]/20"
                            : "bg-white border border-[#065F46]/15"
                        }`}
                      >
                        {m.content}
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${chatWith.name || chatWith.display_name || "Explorer"}...`}
                  className={`flex-1 px-4 py-2 rounded-full text-sm outline-none border ${inputClass}`}
                />
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full text-xs font-semibold bg-[#C9A24D] text-[#141716]"
                >
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Real Explorers List */}
      {loading ? (
        <p className="text-sm opacity-65">Loading real explorers...</p>
      ) : visibleProfiles.length === 0 ? (
        <div className={`p-8 rounded-xl border text-center ${cardClass}`}>
          <span className="font-[family-name:var(--font-space-mono)] text-xs uppercase tracking-widest text-[#C9A24D]">
            You&apos;re First on the Trail
          </span>
          <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold mt-2 mb-2">
            No other explorers have signed up yet
          </h2>
          <p className="text-sm opacity-70 max-w-md mx-auto">
            You&apos;re one of the first explorers here. Share your travel vibe and check back soon as more travelers join the trail.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {visibleProfiles.map((person) => {
            const personName = person.name || person.display_name || "Explorer";
            const shared = (person.interests || []).filter((v) =>
              myVibes.includes(v)
            );
            const req = getRequestWith(person.id);
            const buttonLabel =
              req?.status === "accepted"
                ? `Message ${personName}`
                : req?.status === "pending"
                ? req.sender_id === user.id
                  ? "Request Pending..."
                  : "Review Request"
                : `Connect with ${personName}`;

            return (
              <div
                key={person.id}
                className={`p-6 rounded-xl border flex flex-col justify-between ${cardClass}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full overflow-hidden border border-[#C9A24D]/35 bg-[#065F46]/30 flex items-center justify-center shrink-0">
                        {person.avatar_url ? (
                          <img
                            src={person.avatar_url}
                            alt={personName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-[family-name:var(--font-playfair)] text-base font-semibold text-[#C9A24D]">
                            {personName.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-[family-name:var(--font-playfair)] text-xl font-semibold">
                            {personName}
                          </h3>
                          <VerifiedBadge
                            isVerified={person.is_verified}
                            emailVerified={person.email_verified}
                          />
                        </div>
                        {person.city && (
                          <p className="text-xs opacity-65">{person.city}</p>
                        )}
                      </div>
                    </div>

                    {shared.length > 0 && (
                      <span className="font-[family-name:var(--font-space-mono)] text-[10px] uppercase px-2.5 py-1 rounded-full bg-[#065F46]/35 text-[#C9A24D] border border-[#C9A24D]/35">
                        {shared.length} Shared Vibe{shared.length > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>

                  {person.bio && (
                    <p className="text-sm opacity-80 mb-3 leading-relaxed">
                      {person.bio}
                    </p>
                  )}

                  {person.upcoming && (
                    <p className="text-xs opacity-80 mb-3">
                      <span className="font-[family-name:var(--font-space-mono)] text-[#C9A24D]">
                        NEXT TRIP:
                      </span>{" "}
                      {person.upcoming}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {(person.interests || []).map((tag) => (
                      <span
                        key={tag}
                        className="text-xs px-2.5 py-1 rounded-full border border-[#C9A24D]/25 opacity-80"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setChatWith(person);
                    setRequestNotice(null);
                  }}
                  className="w-full py-2.5 rounded-full text-xs font-semibold bg-[#065F46] hover:bg-[#047857] text-[#F5F0E6] border border-[#C9A24D]/35 transition"
                >
                  {buttonLabel}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}