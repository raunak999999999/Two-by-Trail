import { supabase } from "../supabaseClient";

export type TrustProfile = {
  id: string;
  display_name: string | null;
  social_url: string | null;
  email_verified: boolean;
  phone_verified: boolean;
  is_verified: boolean;
  is_hidden: boolean;
};

/** Send a safe first-contact request before full DMs open */
export async function sendChatRequest(receiverId: string, introMessage: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in first.");
  if (!user.email_confirmed_at) {
    throw new Error("Please verify your email address before messaging travelers.");
  }

  return supabase.from("chat_requests").upsert(
    {
      sender_id: user.id,
      receiver_id: receiverId,
      intro_message: introMessage.trim(),
      status: "pending",
    },
    { onConflict: "sender_id,receiver_id" }
  );
}

/** Accept or decline an incoming chat request */
export async function respondToChatRequest(
  requestId: string,
  status: "accepted" | "declined"
) {
  return supabase.from("chat_requests").update({ status }).eq("id", requestId);
}

/** Block a user so they can no longer appear or message */
export async function blockUser(blockedId: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in first.");

  return supabase.from("blocks").upsert(
    { blocker_id: user.id, blocked_id: blockedId },
    { onConflict: "blocker_id,blocked_id" }
  );
}

/** Report a user (auto-hides their profile after 3 unique reports) */
export async function reportUser(reportedId: string, reason: string) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in first.");

  return supabase.from("reports").upsert(
    { reporter_id: user.id, reported_id: reportedId, reason: reason.trim() },
    { onConflict: "reporter_id,reported_id" }
  );
}

/** Basic anti-scam check for first messages from unverified users */
export function hasSuspiciousFirstMessage(text: string): boolean {
  const pattern = /(https?:\/\/|www\.|wa\.me|whatsapp|telegram|upi|paytm|gpay|phonepe|\b\d{10}\b)/i;
  return pattern.test(text);
}