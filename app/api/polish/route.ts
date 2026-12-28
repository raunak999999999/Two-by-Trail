import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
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

const PROVIDER_TIMEOUT_MS = 12_000;

const slugify = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = PROVIDER_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

/** 1. PRIMARY: Direct Gemini */
async function generateWithGemini(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const ai = new GoogleGenAI({ apiKey });
  const modelsToTry = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];

  for (const model of modelsToTry) {
    try {
      const result = await Promise.race([
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.4,
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error("Gemini timeout")),
            PROVIDER_TIMEOUT_MS
          )
        ),
      ]);

      if (result.text) return result.text;
    } catch (err) {
      console.warn(`Gemini (${model}) failed/timed out:`, err);
    }
  }
  return null;
}

/** 2. FALLBACK: OpenRouter */
async function generateWithOpenRouter(prompt: string): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetchWithTimeout(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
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
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn("OpenRouter failed:", res.status, errText.slice(0, 200));
      return null;
    }

    const data = await res.json();
    return data?.choices?.[0]?.message?.content || null;
  } catch (err) {
    console.warn("OpenRouter errored/timed out:", err);
    return null;
  }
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
    const budgetLabel = (budget || "Budget / Backpacker").trim();
    const vibeLabel = (vibe || "Offbeat & No Crowds").trim();

    const slug = slugify(cleanDest);
    const cacheKey = `v2|${slug}|${dayCount}|${budgetLabel.toLowerCase()}|${vibeLabel.toLowerCase()}`;

    const prompt = buildPrompt(cleanDest, dayCount, budgetLabel, vibeLabel);

    let guide: GuidePayload | null = null;
    let provider = "";

    // 1. Try Gemini
    const geminiRaw = await generateWithGemini(prompt);
    if (geminiRaw) {
      try {
        guide = parseGuideJson(geminiRaw);
        provider = "gemini";
      } catch (err) {
        console.warn("Gemini returned invalid JSON, falling back to OpenRouter:", err);
      }
    }

    // 2. Fallback to OpenRouter
    if (!guide) {
      const orRaw = await generateWithOpenRouter(prompt);
      if (orRaw) {
        try {
          guide = parseGuideJson(orRaw);
          provider = "openrouter";
        } catch (err) {
          console.warn("OpenRouter returned invalid JSON:", err);
        }
      }
    }

    if (!guide) {
      return NextResponse.json(
        { error: "AI polish is briefly busy. Your draft guide is still ready to use." },
        { status: 503 }
      );
    }

    const normalizedGuide = normalizeDayPlan(
      guide,
      dayCount,
      cleanDest,
      vibeLabel
    );

    // Save to Supabase cache so /api/plan serves this polished version instantly next time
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
      mode: "polished-ai",
      provider,
      fromCache: false,
    });
  } catch (err) {
    console.error("Polish API error:", err);
    return NextResponse.json(
      { error: "Could not polish this guide right now." },
      { status: 500 }
    );
  }
}