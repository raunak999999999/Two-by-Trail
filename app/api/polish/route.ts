import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function polishWithGemini(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const ai = new GoogleGenAI({ apiKey });
  for (const model of ["gemini-3.5-flash-lite", "gemini-3.8-flash"]) {
    try {
      const res = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: "application/json" },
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
              "Return ONLY a valid raw JSON object matching the input schema. No markdown fences.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || null;
  } catch {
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

    const prompt = `Polish and enrich this travel guide for "${destination}" (${days} days, ${budget} budget, vibe: ${vibe}).
Keep the EXACT same JSON structure and exact number of dayPlan items (${days}).
Make the prose crisp, practical, and free of tourist clichés.

Current guide JSON:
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

    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    const polished = JSON.parse(cleaned.slice(start, end + 1));

    if (cacheKey) {
      await supabase.from("cached_guides").upsert(
        {
          cache_key: cacheKey,
          destination,
          guide: polished,
          sources: ["AI Polished"],
          updated_at: new Date().toISOString(),
        },
        { onConflict: "cache_key" }
      );
    }

    return NextResponse.json({ guide: polished });
  } catch (err) {
    console.error("Polish API error:", err);
    return NextResponse.json(
      { error: "Could not polish right now. Please try again later." },
      { status: 500 }
    );
  }
}