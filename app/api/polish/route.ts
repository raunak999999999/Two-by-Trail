import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

export const maxDuration = 60;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const norm = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, " ");

const VIBE_DIRECTIVES: Record<string, string> = {
  "Slow Travel & Zero Crowds": `
- START TIME: 08:30 AM – 09:30 AM (unhurried mornings, never rush).
- SPOT PRIORITY: Lead with quiet offbeat spots, lakes, caves, and secondary heritage. Only schedule famous landmarks during off-peak hours (or skip them if overcrowded).
- PACING: Max 2–3 places per day. Mandatory 2.5–3 hour midday lunch & rest break (e.g., 1:00 PM – 4:00 PM).
- CROWD RULE: Strictly warn which weekdays, weekends, and festivals to AVOID.`,

  Spiritual: `
- START TIME: 05:30 AM – 06:00 AM (dawn rituals, river dips, early darshan).
- SPOT PRIORITY: Prioritize sacred temples, ghats, and contemplative ancient shrines/caves first.
- PACING: Early morning temple cluster, mandatory midday lunch & rest until 4:30 PM, then sunset ghat & evening aarti/corridor.
- CROWD RULE: Name exact peak weekdays to avoid (e.g., Mondays for Shiva temples) and note major festivals with crowd warnings.`,

  "Backpacker & Budget": `
- START TIME: 07:00 AM – 07:30 AM.
- SPOT PRIORITY: Free/low-entry landmarks, walkable clusters, and local neighborhoods.
- PACING: Group nearby spots tightly so the traveler can walk or take shared autos instead of private cabs.
- CROWD RULE: Practical timing tips to save money and time.`,

  "Food & Culture": `
- START TIME: 08:00 AM (iconic local breakfast window).
- SPOT PRIORITY: Legendary eateries, artisan workshops, heritage lanes, and local bazaars.
- PACING: Anchor each day around breakfast, traditional lunch, afternoon craft walk, and evening street-food lane.
- CROWD RULE: Give exact arrival times to beat queues at famous food spots.`,
};

function getVibeDirective(vibe: string): string {
  return (
    VIBE_DIRECTIVES[vibe] ||
    `- Tailor spot selection, wake-up time, pacing, food, and crowd advice strictly to the vibe: "${vibe}". Include a realistic midday lunch & rest break.`
  );
}

function safeParseJson(raw: string): Record<string, unknown> | null {
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) return null;
    return JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    return null;
  }
}

async function polishWithGemini(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("Polish: GEMINI_API_KEY is missing");
    return null;
  }
  const ai = new GoogleGenAI({ apiKey });
  for (const model of ["gemini-3.5-flash-lite", "gemini-3.8-flash"]) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      });
      if (res.text) return res.text;
    } catch (err) {
      console.warn(`Polish Gemini ${model} failed:`, err);
    }
  }
  return null;
}

async function polishWithOpenRouter(prompt: string): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch("[https://openrouter.ai/api/v1/chat/completions](https://openrouter.ai/api/v1/chat/completions)", {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "[https://two-by-trail.vercel.app](https://two-by-trail.vercel.app)",
        "X-Title": "Two by Trail",
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [
          {
            role: "system",
            content:
              "Return ONLY a valid raw JSON object matching the exact schema keys provided. No markdown fences or extra text.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
      }),
    });
    if (!res.ok) {
      console.warn(`Polish OpenRouter HTTP ${res.status}`);
      return null;
    }
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || null;
  } catch (err) {
    console.warn("Polish OpenRouter failed:", err);
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const { guide, destination, days, budget, vibe, cacheKey } =
      await req.json();

    if (!guide || !destination) {
      return NextResponse.json(
        { error: "Missing guide data to polish." },
        { status: 400 }
      );
    }

    const vibeDirective = getVibeDirective(vibe || "Slow Travel & Zero Crowds");
    const schemaKeys = Object.keys(guide);

    const prompt = `You are Two by Trail, a specialist travel planner for India.
COMPLETELY REWRITE the content of this travel guide for "${destination}" (${days} days, ${budget} budget, vibe: "${vibe}").

CRITICAL — IGNORE ALL PLACEHOLDER / WIKIPEDIA TEXT IN THE INPUT JSON.
The input JSON below is ONLY provided so you preserve the EXACT same JSON key names (${schemaKeys.join(", ")}) and data types (strings vs arrays) and exact number of day entries (${days}).

VIBE PRIORITY RULES (OBEY STRICTLY — REORDER AND SWAP PLACES TO MATCH THIS VIBE):
${vibeDirective}

QUALITY RULES:
1. OVERVIEW: Write 2–3 crisp sentences of real history, identity, and why it fits "${vibe}". NO Wikipedia population/area stats and NO cut-off sentences.
2. BEST TIME & CROWD LEVEL: Name exact ideal months, specific weekdays to avoid (e.g., Mondays at major Shiva temples), and 1 major festival to either experience or avoid based on the vibe.
3. HOW TO REACH: Name the EXACT nearest railway station + distance (km), EXACT nearest airport + IATA code + distance (km), and local transit options for a ${budget} budget.
4. MUST VISIT & OFFBEAT SPOTS: Every spot MUST be a REAL named place in/near ${destination} (NEVER write "old town", "main viewpoint", or "secondary village lanes"). If ${destination} is a large state (like Assam), pick ONE cohesive ${days}-day route cluster instead of treating the state as one town.
5. LOCAL FOOD & SIGNATURE BUYS: Name REAL local dishes and authentic local crafts/specialties (NEVER write "regional thali" or "locally crafted keepsake").
6. DAY-BY-DAY PLAN: Use realistic time blocks (e.g., "06:00 AM – 08:30 AM"), group nearby places geographically, and include a midday lunch & rest window.

Schema reference (keep exact keys & structure, replace ALL generic values):
${JSON.stringify(guide)}`;

    const raw =
      (await polishWithGemini(prompt)) || (await polishWithOpenRouter(prompt));

    if (!raw) {
      return NextResponse.json(
        {
          error:
            "AI polish is temporarily busy. Your base guide is unchanged.",
        },
        { status: 503 }
      );
    }

    const polished = safeParseJson(raw);
    if (!polished) {
      console.warn("Polish returned invalid JSON:", raw.slice(0, 200));
      return NextResponse.json(
        { error: "AI returned an incomplete guide. Please tap Retry." },
        { status: 502 }
      );
    }

    const effectiveCacheKey =
      cacheKey ||
      `v3|${norm(String(destination))}|${Number(days) || 4}|${norm(
        String(budget || "Moderate")
      )}|${norm(String(vibe || "Slow Travel & Zero Crowds"))}`;

    await supabase.from("cached_guides").upsert(
      {
        cache_key: effectiveCacheKey,
        destination,
        guide: polished,
        sources: ["AI Polished"],
        updated_at: new Date().toISOString(),
      },
      { onConflict: "cache_key" }
    );

    return NextResponse.json({ guide: polished });
  } catch (err) {
    console.error("Polish API error:", err);
    return NextResponse.json(
      { error: "Could not polish right now. Please try again later." },
      { status: 500 }
    );
  }
}