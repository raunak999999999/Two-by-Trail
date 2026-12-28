import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const REGIONS = [
  // North & Western Himalayas
  "Kumaon-Garhwal",
  "Spiti / Kinnaur",
  "Chamba & Pangi Valley",
  "Zanskar & Suru Valley",
  "Tirthan & Great Himalayan foothills",

  // Northeast & Eastern Himalayas
  "Eastern Himalayas (Sikkim / Darjeeling-Kalimpong)",
  "Arunachal foothills & Ziro / Mechuka",
  "Meghalaya (West Khasi & Garo Hills)",
  "Majuli & Upper Assam river islands",
  "Nagaland & Manipur hill villages",
  "Tripura & Mizoram ridges",

  // West & Central India
  "Aravalli foothills (Kumbhalgarh / Sirohi)",
  "Rann of Kutch & Banni grasslands",
  "Saurashtra coast (Mahuva / Diu outskirts)",
  "Konkan coast & Sahyadri passes",
  "Western Ghats (Agumbe / Sakleshpur / Kodagu edges)",
  "Vindhya / Bundelkhand (Orchha / Panna / Khajuraho outskirts)",
  "Satpura range (Tamia / Patalkot)",
  "Bastar & Dandakaranya plateau",
  "Chota Nagpur plateau (Netarhat / Hazaribagh)",

  // East & Coastal Plains
  "Sundarbans tidal islands",
  "Odisha hinterland (Koraput / Rayagada)",
  "Chilika outskirts & northern Odisha coast",

  // South India & Deccan
  "Deccan plateau (Badami / Aihole / Bidar)",
  "Malabar hinterland & Wayanad edges",
  "Nilgiris outskirts (Kotagiri / Silent Valley belt)",
  "Chettinad & rural Pudukkottai",
  "Eastern Ghats (Araku / Lambasingi / Yelagiri)",
  "Coromandel backwaters & Pulicat edge",
  "Nallamala forest belt & Gandikota canyon",
];

const MODES = [
  "passenger train",
  "state bus",
  "foot + local ferry",
  "shared jeep",
  "overnight local bus",
];

const WINDOWS = [
  "pre-dawn",
  "late monsoon",
  "post-harvest dusk",
  "winter fog morning",
  "mid-afternoon heat",
];

const TENSIONS = [
  "the schedule slipped and changed the plan",
  "the map or online info turned out to be outdated",
  "shared a table or ride with a local who knew a better stop",
  "weather forced a short detour or wait",
];

const pick = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

// Format current date as YYYY-MM-DD in IST (UTC+5:30)
function getTodayIST(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (
    process.env.CRON_SECRET &&
    authHeader !== `Bearer ${process.env.CRON_SECRET}`
  ) {
    console.warn("[daily-story] Unauthorized request blocked");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!supabaseUrl || !serviceKey || !geminiKey) {
    console.error("[daily-story] Missing required environment variables");
    return NextResponse.json(
      { error: "Missing required environment variables" },
      { status: 500 }
    );
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const today = getTodayIST();

  // 1. Duplicate-story guard: skip if today's dispatch already exists
  const { data: existingToday, error: checkError } = await supabase
    .from("stories")
    .select("id, title")
    .eq("date", today)
    .limit(1);

  if (checkError) {
    console.error("[daily-story] Failed checking existing stories:", checkError.message);
    return NextResponse.json({ error: checkError.message }, { status: 500 });
  }

  if (existingToday && existingToday.length > 0) {
    console.log(`[daily-story] Skipped — dispatch already exists for ${today}: ${existingToday[0].id}`);
    return NextResponse.json({
      ok: true,
      skipped: true,
      id: existingToday[0].id,
      title: existingToday[0].title,
    });
  }

  const { data: recentStories } = await supabase
    .from("stories")
    .select("location")
    .order("created_at", { ascending: false })
    .limit(30);

  const usedLocations = (recentStories || [])
    .map((s: { location: string }) => s.location)
    .join(", ");

  const region = pick(REGIONS);
  const mode = pick(MODES);
  const windowLabel = pick(WINDOWS);
  const tension = pick(TENSIONS);

  console.log(`[daily-story] Generating ${today} dispatch (${region} | ${mode})`);

  const prompt = `You are writing a daily field dispatch for "Two by Trail" about a real, offbeat, uncrowded destination in India for skeptical, experienced travelers.
Write like a lived-in, first-person notebook entry—specific, unsentimental, grounded in friction and honest detail. Do NOT include any author or writer name inside the story.

Today's seed:
- Region: ${region}
- Mode: ${mode}
- Window: ${windowLabel}
- Tension: ${tension}

Rules:
- Total length of the "content" paragraphs combined MUST be between 300 and 350 words.
- Avoid repeating these recent locations: ${usedLocations || "none yet"}.
- Include at least 2 concrete sensory details (smell, sound, texture, temperature) and 1–2 small practical numbers (cost in ₹, exact time, distance in km, or altitude).
- Include 1 moment of real friction, delay, or wrong assumption.
- Never use: "hidden gem", "bucket list", "tapestry", "breathtaking", "unforgettable", "delve", "testament", "nestled", or "whether you're a...".
- End on a grounded observation, not a moral, travel-brochure summary, or call to action.

Return ONLY valid JSON with this exact structure (no markdown fences):
{
  "title": "Grounded 4-8 word title (no clichés)",
  "location": "Place Name, State",
  "vibe": "One of: Slow Travel | No Crowds | Train Journeys | Mountain Trails | Coastal Calm | Local Culture",
  "readTime": "3 min read",
  "excerpt": "One crisp 20-30 word summary sentence.",
  "content": [
    "Paragraph 1 (concrete scene-setting + arrival detail, ~100-120 words).",
    "Paragraph 2 (local detail, route quirk, or the friction/wrong assumption, ~110-130 words).",
    "Paragraph 3 (grounded observation or quiet takeaway, ~80-100 words)."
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

    if (!geminiRes.ok) {
      console.error("[daily-story] Gemini API error:", geminiRes.status, JSON.stringify(geminiData));
      return NextResponse.json(
        { error: "Gemini API request failed", status: geminiRes.status },
        { status: 502 }
      );
    }

    const rawText =
      geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    if (!rawText) {
      console.error("[daily-story] Empty response from Gemini:", JSON.stringify(geminiData));
      return NextResponse.json(
        { error: "Empty response from Gemini", details: geminiData },
        { status: 502 }
      );
    }

    const parsed = JSON.parse(rawText);
    const cleanLoc = String(parsed.location || "dispatch")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${today}-${cleanLoc}`;

    const { error: insertError } = await supabase.from("stories").insert({
      id: slug,
      title: parsed.title,
      author: "Two by Trail",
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
      console.error("[daily-story] Supabase insert error:", insertError.message);
      return NextResponse.json(
        { error: insertError.message },
        { status: 500 }
      );
    }

    console.log(`[daily-story] Published: ${slug} — "${parsed.title}"`);
    return NextResponse.json({ ok: true, id: slug, title: parsed.title });
  } catch (err) {
    console.error("[daily-story] Unhandled error:", String(err));
    return NextResponse.json(
      { error: "Failed to generate daily story", details: String(err) },
      { status: 500 }
    );
  }
}