import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type DayPlanItem = {
  day: string;
  plan: string;
};

type GuidePayload = {
  destination?: string;
  summary?: string;
  bestTime?: string;
  crowdLevel?: string;
  mustVisit?: string[];
  offbeatSpots?: string[];
  localFood?: string[];
  worthItBuys?: string[];
  howToReach?: string;
  dayPlan?: DayPlanItem[];
};

const norm = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, " ");

async function generateWithOpenRouter(prompt: string): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(15000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://two-by-trail.vercel.app",
        "X-Title": "Two by Trail",
      },
      body: JSON.stringify({
        model: "openrouter/free",
        messages: [
          {
            role: "system",
            content:
              "You are a grounded, practical travel researcher. Return ONLY a valid raw JSON object—no markdown fences, no extra commentary.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
      }),
    });

    if (!res.ok) {
      console.warn("OpenRouter failed with status:", res.status);
      return null;
    }

    const data = await res.json();
    return data?.choices?.[0]?.message?.content || null;
  } catch (err) {
    console.warn("OpenRouter timed out or errored, falling back to Gemini:", err);
    return null;
  }
}

async function generateWithGemini(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  const modelsToTry = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];

  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: "application/json" },
      });
      if (response.text) return response.text;
    } catch {
      console.warn(`Gemini model ${model} failed, trying next fallback...`);
    }
  }
  return null;
}

function parseGuideJson(raw: string): GuidePayload {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("No JSON object found in model response");
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as GuidePayload;
}

function buildPrompt(
  cleanDest: string,
  dayCount: number,
  budgetLabel: string,
  vibeLabel: string
): string {
  return `You are a grounded, practical travel researcher for "Two by Trail".
Create an accurate, practical travel guide for:
- Destination: ${cleanDest}
- Duration: EXACTLY ${dayCount} ${dayCount === 1 ? "day" : "days"} (do NOT shorten or lengthen this)
- Budget Style: ${budgetLabel}
- Vibe: ${vibeLabel}

Return ONLY a valid JSON object with this exact structure:
{
  "destination": "City/Region, State/Country",
  "summary": "2-sentence overview tailored to the vibe.",
  "bestTime": "Best months to visit and seasonal note",
  "crowdLevel": "Low / Moderate / High + brief tip on avoiding crowds",
  "mustVisit": ["Place 1 - short reason", "Place 2 - short reason", "Place 3 - short reason"],
  "offbeatSpots": ["Hidden spot 1 - why it's special", "Hidden spot 2 - why it's special"],
  "localFood": ["Dish 1 - taste & where to try", "Dish 2 - taste & where to try"],
  "worthItBuys": ["Item 1 - approx price", "Item 2 - approx price"],
  "howToReach": "Practical routes (train/bus/flight) with approximate fares",
  "dayPlan": [
    { "day": "Day 1", "plan": "Concise, realistic itinerary" }
  ]
}
Rules for dayPlan:
- Must contain EXACTLY ${dayCount} objects: "Day 1"${dayCount > 1 ? ` through "Day ${dayCount}"` : " only"}.
- Never cap at 2 days when Duration is higher, and never add Day 2 when Duration is 1.`;
}

function normalizeDayPlan(
  guide: GuidePayload,
  dayCount: number,
  cleanDest: string,
  vibeLabel: string
): GuidePayload {
  const existing = Array.isArray(guide.dayPlan) ? [...guide.dayPlan] : [];

  let adjusted: DayPlanItem[];
  if (existing.length > dayCount) {
    adjusted = existing.slice(0, dayCount);
  } else {
    adjusted = [...existing];
    for (let i = existing.length + 1; i <= dayCount; i++) {
      adjusted.push({
        day: `Day ${i}`,
        plan: `Unhurried ${vibeLabel.toLowerCase()} day around ${cleanDest}: explore a quieter neighborhood, local eateries, and late-afternoon viewpoints.`,
      });
    }
  }

  adjusted = adjusted.map((item, idx) => ({
    day: item?.day?.trim() || `Day ${idx + 1}`,
    plan: item?.plan?.trim() || `Explore ${cleanDest} at a slow pace.`,
  }));

  return { ...guide, dayPlan: adjusted };
}

async function runGuideGeneration(prompt: string): Promise<any> {
  let rawText = await generateWithOpenRouter(prompt);
  if (rawText) {
    try {
      return parseGuideJson(rawText);
    } catch {
      console.warn("OpenRouter returned invalid JSON, falling back to Gemini...");
    }
  }

  rawText = await generateWithGemini(prompt);
  if (rawText) {
    try {
      return parseGuideJson(rawText);
    } catch {
      console.warn("Gemini returned invalid JSON.");
    }
  }

  return null;
}

export async function POST(req: Request) {
  try {
    const { destination, days, budget, vibe } = await req.json();
    const cleanDest = (destination || "").trim().replace(/\s+/g, " ");

    if (!cleanDest) {
      return NextResponse.json(
        { error: "Please enter a destination." },
        { status: 400 }
      );
    }

    const dayCount = Math.min(Math.max(Number(days) || 4, 1), 21);
    const budgetLabel = (budget || "Budget / Backpacker").trim().replace(/\s+/g, " ");
    const vibeLabel = (vibe || "Offbeat & No Crowds").trim().replace(/\s+/g, " ");

    const cacheKey = `v2|${norm(cleanDest)}|${dayCount}|${norm(budgetLabel)}|${norm(vibeLabel)}`;

    // 1. Check Supabase cache (14-day fresh window)
    const cacheRes = await supabase
      .from("cached_guides")
      .select("*")
      .eq("cache_key", cacheKey)
      .maybeSingle();

    if (cacheRes.error) {
      console.error("Supabase cache read failed:", cacheRes.error);
    }

    const weather = null;
    const communityNotes: unknown[] = [];

    if (cacheRes.data) {
      const updatedAt = new Date(cacheRes.data.updated_at).getTime();
      const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
      if (!Number.isNaN(updatedAt) && Date.now() - updatedAt < fourteenDaysMs) {
        const cachedGuide = normalizeDayPlan(
          (cacheRes.data.guide || {}) as GuidePayload,
          dayCount,
          cleanDest,
          vibeLabel
        );
        return NextResponse.json({
          guide: cachedGuide,
          sources: cacheRes.data.sources || [],
          weather,
          communityNotes,
          fromCache: true,
        });
      }
    }

    // 2. Single-pass generation: OpenRouter (15s cap) -> Gemini fallback
    const guide = await runGuideGeneration(
      buildPrompt(cleanDest, dayCount, budgetLabel, vibeLabel)
    );

    // 3. Fallback to older cached guide if both providers are unavailable
    if (!guide) {
      if (cacheRes.data) {
        const staleGuide = normalizeDayPlan(
          (cacheRes.data.guide || {}) as GuidePayload,
          dayCount,
          cleanDest,
          vibeLabel
        );
        return NextResponse.json({
          guide: staleGuide,
          sources: cacheRes.data.sources || [],
          weather,
          communityNotes,
          fromCache: true,
        });
      }
      return NextResponse.json(
        {
          error:
            "Our live trail researcher is briefly busy right now. Please try again in a few seconds.",
        },
        { status: 503 }
      );
    }

    const normalizedGuide = normalizeDayPlan(
      guide,
      dayCount,
      cleanDest,
      vibeLabel
    );

    const { error: upsertError } = await supabase
      .from("cached_guides")
      .upsert(
        {
          cache_key: cacheKey,
          destination: cleanDest,
          guide: normalizedGuide,
          sources: [],
          updated_at: new Date().toISOString(),
        },
        { onConflict: "cache_key" }
      );

    if (upsertError) {
      console.error("Supabase cache upsert failed:", upsertError);
    }

    return NextResponse.json({
      guide: normalizedGuide,
      sources: [],
      weather,
      communityNotes,
      fromCache: false,
    });
  } catch (err: unknown) {
    console.error("Travel Planner API error:", err);
    return NextResponse.json(
      {
        error:
          "We couldn't build this field guide just now. Please try again in a moment.",
      },
      { status: 500 }
    );
  }
}