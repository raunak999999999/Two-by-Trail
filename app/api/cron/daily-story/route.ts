import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!supabaseUrl || !serviceKey || !geminiKey) {
    return NextResponse.json(
      { error: "Missing required environment variables" },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey);

  const { data: recentStories } = await supabase
    .from("stories")
    .select("location")
    .order("created_at", { ascending: false })
    .limit(30);

  const usedLocations = (recentStories || [])
    .map((s: { location: string }) => s.location)
    .join(", ");

  const prompt = `Write one short, atmospheric editorial travel dispatch for "Two by Trail" about a real, offbeat, uncrowded destination in India.
Avoid repeating these recent locations: ${usedLocations || "none yet"}.

Return ONLY valid JSON with this exact structure (no markdown fences):
{
  "title": "Evocative 4-8 word title",
  "location": "Place Name, State",
  "vibe": "One of: Slow Travel | No Crowds | Train Journeys | Mountain Trails | Coastal Calm | Local Culture",
  "readTime": "3 min read",
  "excerpt": "One compelling 20-30 word summary sentence.",
  "content": [
    "Paragraph 1 (vivid scene-setting, 3-4 sentences).",
    "Paragraph 2 (local detail, route or hidden spot, 3-4 sentences).",
    "Paragraph 3 (practical quiet-travel takeaway, 2-3 sentences)."
  ]
}`;

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" },
        }),
      }
    );

    const geminiData = await geminiRes.json();
    const rawText =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    if (!rawText) {
      return NextResponse.json(
        { error: "Empty response from Gemini", details: geminiData },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText);
    const today = new Date().toISOString().slice(0, 10);
    const cleanLoc = String(parsed.location || "dispatch")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${today}-${cleanLoc}`;

    const { error: insertError } = await supabase.from("stories").insert({
      id: slug,
      title: parsed.title,
      author: "Two by Trail Desk",
      location: parsed.location,
      date: today,
      read_time: parsed.readTime || "3 min read",
      vibe: parsed.vibe || "Slow Travel",
      excerpt: parsed.excerpt,
      content: parsed.content,
      likes: 0,
      is_approved: true,
    });

    if (insertError) {
      return NextResponse.json(
        { error: insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, id: slug, title: parsed.title });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to generate daily story", details: String(err) },
      { status: 500 }
    );
  }
}