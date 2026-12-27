import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

type ChatTurn = {
  role: "user" | "assistant";
  text: string;
};

export async function POST(req: Request) {
  try {
    const { question, destination, guideContext, history } = await req.json();

    if (!question || !question.trim()) {
      return NextResponse.json(
        { error: "Please type a travel question." },
        { status: 400 }
      );
    }

    const recentHistory = Array.isArray(history)
      ? (history as ChatTurn[])
          .slice(-6)
          .map((m) => `${m.role === "user" ? "Traveler" : "Two by Trail AI"}: ${m.text}`)
          .join("\n")
      : "";

    const prompt = `You are the friendly, practical travel assistant inside "Two by Trail".
Answer the traveler's question directly, concisely, and accurately in plain text (short paragraphs or bullet points—no JSON, no markdown code blocks).
Be honest if something like live bus timings or road closures should be double-checked locally.

${destination ? `Current Destination: ${destination}` : ""}
${guideContext ? `Current Field Guide Context:\n${JSON.stringify(guideContext)}` : ""}
${recentHistory ? `\nRecent Conversation:\n${recentHistory}` : ""}

Traveler's Question: ${question.trim()}`;

    const modelsToTry = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
    let answer = "";
    let lastError: unknown = null;

    for (const model of modelsToTry) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });
        if (response.text) {
          answer = response.text.trim();
          break;
        }
      } catch (err) {
        lastError = err;
        console.warn(`Ask model ${model} failed, trying fallback...`);
      }
    }

    if (!answer) {
      console.error("All ask models failed:", lastError);
      return NextResponse.json(
        {
          error:
            "Our travel assistant is briefly busy right now. Please try asking again in a few seconds.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ answer });
  } catch (err: unknown) {
    console.error("Ask API error:", err);
    return NextResponse.json(
      { error: "Could not answer right now. Please try again." },
      { status: 500 }
    );
  }
}