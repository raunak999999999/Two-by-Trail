import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function generateWithOpenRouter(prompt: string): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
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
  });

  if (!res.ok) {
    console.warn("OpenRouter failed with status:", res.status);
    return null;
  }

  const data = await res.json();
  return data?.choices?.[0]?.message?.content || null;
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
    } catch (err) {
      console.warn(`Gemini model ${model} failed, trying next fallback...`);
    }
  }
  return null;
}

function parseGuideJson(raw: string) {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  // Extract outermost JSON object in case a free model adds a brief intro/outro
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("No JSON object found in model response");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

export async function POST(req: Request) {
  try {
    const { destination, days, budget, vibe } = await req.json();
    const cleanDest = (destination || "").trim();

    if (!cleanDest) {
      return NextResponse.json(
        { error: "Please enter a destination." },
        { status: 400 }
      );
    }

    const cacheKey = `${cleanDest.toLowerCase()}|${days || "3-4 days"}|${
      budget || "Budget / Backpacker"
    }|${vibe || "Offbeat & No Crowds"}`;

    // 1. Check Supabase cache (14-day fresh window)
    const cacheRes = await supabase
      .from("cached_guides")
      .select("*")
      .eq("cache_key", cacheKey)
      .maybeSingle();

    const weather = null;
    const communityNotes: unknown[] = [];

    if (cacheRes.data) {
      const updatedAt = new Date(cacheRes.data.updated_at).getTime();
      const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
      if (Date.now() - updatedAt < fourteenDaysMs) {
        return NextResponse.json({
          guide: cacheRes.data.guide,
          sources: cacheRes.data.sources || [],
          weather,
          communityNotes,
          fromCache: true,
        });
      }
    }

    // 2. Build prompt
    const prompt = `You are a grounded, practical travel researcher for "Two by Trail".
Create an accurate, practical travel guide for:
- Destination: ${cleanDest}
- Duration: ${days || "3-4 days"}
- Budget Style: ${budget || "Budget / Backpacker"}
- Vibe: ${vibe || "Offbeat & No Crowds"}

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
    { "day": "Day 1", "plan": "Concise, realistic itinerary" },
    { "day": "Day 2", "plan": "Concise, realistic itinerary" }
  ]
}`;

    // 3. Try OpenRouter first, then fall back to Gemini
    let rawText = await generateWithOpenRouter(prompt);
    let guide = null;

    if (rawText) {
      try {
        guide = parseGuideJson(rawText);
      } catch (err) {
        console.warn("OpenRouter returned invalid JSON, falling back to Gemini...");
      }
    }

    if (!guide) {
      rawText = await generateWithGemini(prompt);
      if (rawText) {
        guide = parseGuideJson(rawText);
      }
    }

    // 4. Fallback to older cached guide if both providers are unavailable
    if (!guide) {
      if (cacheRes.data) {
        return NextResponse.json({
          guide: cacheRes.data.guide,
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

    await supabase.from("cached_guides").upsert({
      cache_key: cacheKey,
      destination: cleanDest,
      guide,
      sources: [],
      updated_at: new Date().toISOString(),
    });

    return NextResponse.json({
      guide,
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