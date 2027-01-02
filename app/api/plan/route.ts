import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";

export const maxDuration = 60;

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

const DAILY_LIMIT = 3;
const dailyUsageMap = new Map<string, { date: string; count: number }>();

const UNLIMITED_EMAILS = new Set(["rrounak730@gmail.com"]);

function isUnlimitedUser(email?: string | null): boolean {
  if (!email) return false;
  return UNLIMITED_EMAILS.has(email.trim().toLowerCase());
}

type DayPlanItem = {
  day: string;
  plan: string;
};

type WeatherInfo = {
  tempC: number;
  windKmh: number;
  summary: string;
};

type WeatherResult = WeatherInfo | null;

type GuidePayload = {
  destination: string;
  summary: string;
  bestTime: string;
  crowdLevel: string;
  mustVisit: string[];
  offbeatSpots: string[];
  localFood: string[];
  worthItBuys: string[];
  howToReach: string;
  dayPlan: DayPlanItem[];
};

const norm = (value: string) =>
  value.trim().toLowerCase().replace(/\s+/g, " ");

const toSlug = (value: string) =>
  norm(value)
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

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

function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  if (ip === "unknown") return { allowed: true, remaining: DAILY_LIMIT };
  const today = getTodayKey();
  const entry = dailyUsageMap.get(ip);
  if (!entry || entry.date !== today) {
    return { allowed: true, remaining: DAILY_LIMIT };
  }
  return {
    allowed: entry.count < DAILY_LIMIT,
    remaining: Math.max(0, DAILY_LIMIT - entry.count),
  };
}

function recordUsage(ip: string) {
  if (ip === "unknown") return;
  const today = getTodayKey();
  const entry = dailyUsageMap.get(ip);
  if (!entry || entry.date !== today) {
    dailyUsageMap.set(ip, { date: today, count: 1 });
  } else {
    entry.count += 1;
  }
}

function safeParseJson<T = Record<string, unknown>>(raw: string): T | null {
  try {
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) return null;
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

function parseGuideJson(raw: string): GuidePayload | null {
  const parsed = safeParseJson<GuidePayload>(raw);
  if (!parsed || typeof parsed !== "object" || !parsed.summary) return null;
  return parsed;
}

async function generateWithGemini(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("Plan: GEMINI_API_KEY is missing");
    return null;
  }
  const ai = new GoogleGenAI({ apiKey });
  for (const model of [
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-2.5-flash-lite",
  ]) {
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
      console.warn(`Plan Gemini ${model} failed:`, err);
    }
  }
  return null;
}

async function generateWithOpenRouter(
  prompt: string,
  timeoutMs = 15000
): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch("[https://openrouter.ai/api/v1/chat/completions](https://openrouter.ai/api/v1/chat/completions)", {
      method: "POST",
      signal: AbortSignal.timeout(timeoutMs),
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
              "Return ONLY a valid raw JSON object matching the requested schema. No markdown fences or extra text.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
      }),
    });
    if (!res.ok) {
      console.warn(`Plan OpenRouter HTTP ${res.status}`);
      return null;
    }
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || null;
  } catch (err) {
    console.warn("Plan OpenRouter failed:", err);
    return null;
  }
}

function buildDayPlan(
  cleanDest: string,
  dayCount: number,
  vibeLabel: string,
  mustVisit: string[],
  offbeatSpots: string[],
  localFood: string[]
): DayPlanItem[] {
  const pool = [...mustVisit, ...offbeatSpots];
  const plans: DayPlanItem[] = [];

  for (let i = 1; i <= dayCount; i++) {
    const primary = pool[(i - 1) % Math.max(pool.length, 1)];
    const secondary = pool.length > 1 ? pool[i % pool.length] : null;
    const food = localFood[(i - 1) % Math.max(localFood.length, 1)];

    let text = "";
    if (i === 1) {
      text = `Arrive in ${cleanDest} and ease into a ${vibeLabel.toLowerCase()} pace.`;
      if (primary) text += ` Start with ${primary}.`;
      if (food) text += ` Later, try ${food}.`;
    } else if (i === dayCount && dayCount > 1) {
      text = `Slow final morning in ${cleanDest}.`;
      if (secondary) text += ` Catch ${secondary} before crowds build.`;
      text += ` Pick up any local keepsakes and head out comfortably before dark.`;
    } else {
      text = `Dedicated ${vibeLabel.toLowerCase()} day around ${cleanDest}.`;
      if (primary) text += ` Morning: ${primary}.`;
      if (secondary && secondary !== primary)
        text += ` Afternoon: ${secondary}.`;
      if (food) text += ` Evening bite: ${food}.`;
    }

    plans.push({ day: `Day ${i}`, plan: text });
  }

  return plans;
}

function cleanWikitext(raw: string): string {
  return raw
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, "$1")
    .replace(/\[https?:\/\/[^\s\]]+\s+([^\]]+)\]/g, "$1")
    .replace(/\[https?:\/\/[^\s\]]+\]/g, "")
    .replace(/'''?/g, "")
    .replace(/\{\{[^}]+\}\}/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function parseWikivoyageListings(
  wikitext: string,
  tag: "see" | "do" | "eat" | "buy",
  maxItems = 5
): string[] {
  const regex = new RegExp(
    `\\{\\{\\s*${tag}\\s*\\|([\\s\\S]*?)\\}\\}`,
    "gi"
  );
  const items: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(wikitext)) !== null && items.length < maxItems) {
    const body = match[1];
    const nameMatch =
      body.match(/\|\s*name\s*=\s*([^|\n]+)/i) ||
      body.match(/^name\s*=\s*([^|\n]+)/i);
    const contentMatch = body.match(/\|\s*content\s*=\s*([^|]+)/i);
    const dirMatch = body.match(/\|\s*directions\s*=\s*([^|\n]+)/i);

    const name = nameMatch ? cleanWikitext(nameMatch[1]) : "";
    if (!name) continue;

    const desc = contentMatch
      ? cleanWikitext(contentMatch[1]).slice(0, 140)
      : dirMatch
      ? cleanWikitext(dirMatch[1]).slice(0, 120)
      : "";

    items.push(desc ? `${name} — ${desc}` : name);
  }
  return items;
}

function extractSectionText(wikitext: string, heading: string): string {
  const regex = new RegExp(
    `==\\s*${heading}\\s*==([\\s\\S]*?)(?=\\n==[^=]|$)`,
    "i"
  );
  const match = wikitext.match(regex);
  if (!match) return "";
  return cleanWikitext(match[1]);
}

async function fetchWikivoyageFallback(
  cleanDest: string,
  dayCount: number,
  vibeLabel: string
): Promise<{ guide: GuidePayload; source: string }> {
  const shortName = cleanDest.split(",")[0]?.trim() || cleanDest;

  // 1. Try Wikivoyage raw wikitext via Revisions API (captures {{see}}, {{do}}, {{eat}}, {{buy}})
  try {
    const wvUrl = `[https://en.wikivoyage.org/w/api.php?action=query&prop=revisions&rvslots=*&rvprop=content&redirects=1&format=json&formatversion=2&titles=$](https://en.wikivoyage.org/w/api.php?action=query&prop=revisions&rvslots=*&rvprop=content&redirects=1&format=json&formatversion=2&titles=$){encodeURIComponent(
      shortName
    )}`;
    const res = await fetch(wvUrl, {
      headers: {
        "User-Agent": "TwoByTrail/1.0 ([https://two-by-trail.vercel.app](https://two-by-trail.vercel.app))",
      },
      signal: AbortSignal.timeout(6000),
    });

    if (res.ok) {
      const data = await res.json();
      const page = data?.query?.pages?.[0];
      const wikitext: string =
        page?.revisions?.[0]?.slots?.main?.content || "";

      if (page && !page.missing && wikitext.length > 200) {
        const title = page.title || cleanDest;

        const introPart = wikitext.split(/\n==/)[0] || "";
        const understandText = extractSectionText(wikitext, "Understand");
        const rawSummary = cleanWikitext(introPart) || understandText;
        const summary =
          rawSummary.length > 340
            ? `${rawSummary.slice(0, 337).trim()}...`
            : rawSummary;

        const getInText = extractSectionText(wikitext, "Get in");
        const howToReach = getInText
          ? getInText.slice(0, 320).trim()
          : `Reach ${title} via the nearest major railway station or regional airport, then continue by local bus or cab.`;

        const climateText = extractSectionText(wikitext, "Climate");
        const bestTime = climateText
          ? climateText.slice(0, 220).trim()
          : "October to March for most plains; shoulder months (Apr–Jun / Sep–Oct) for hill regions.";

        const mustVisit = parseWikivoyageListings(wikitext, "see", 6);
        const offbeatSpots = parseWikivoyageListings(wikitext, "do", 4);
        const localFood = parseWikivoyageListings(wikitext, "eat", 4);
        const worthItBuys = parseWikivoyageListings(wikitext, "buy", 3);

        if (mustVisit.length > 0 || offbeatSpots.length > 0) {
          return {
            source: "Wikivoyage",
            guide: {
              destination: title,
              summary:
                summary ||
                `${title} — travel guide structured for a ${vibeLabel.toLowerCase()} pace.`,
              bestTime,
              crowdLevel:
                "Start early in the morning (before 9 AM) and avoid major holiday weekends for a calmer experience.",
              howToReach,
              mustVisit,
              offbeatSpots,
              localFood,
              worthItBuys,
              dayPlan: buildDayPlan(
                title,
                dayCount,
                vibeLabel,
                mustVisit,
                offbeatSpots,
                localFood
              ),
            },
          };
        }
      }
    }
  } catch (err) {
    console.warn("Wikivoyage fallback failed:", err);
  }

  // 2. Fall back to Wikipedia summary only if Wikivoyage has no page
  let title = cleanDest;
  let summary = `Travel overview for ${cleanDest}. Tap Regenerate above to build a full day-by-day AI itinerary.`;

  try {
    const wikiRes = await fetch(
      `[https://en.wikipedia.org/api/rest_v1/page/summary/$](https://en.wikipedia.org/api/rest_v1/page/summary/$){encodeURIComponent(
        shortName
      )}`,
      {
        headers: {
          "User-Agent": "TwoByTrail/1.0 ([https://two-by-trail.vercel.app](https://two-by-trail.vercel.app))",
        },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (wikiRes.ok) {
      const data = await wikiRes.json();
      if (data?.extract) {
        title = data.title || cleanDest;
        summary = String(data.extract).slice(0, 360).trim();
      }
    }
  } catch {
    // keep default summary
  }

  return {
    source: "Wikipedia",
    guide: {
      destination: title,
      summary,
      bestTime:
        "October to March for most plains; shoulder months (Apr–Jun / Sep–Oct) for hills.",
      crowdLevel:
        "Visit key spots early morning and avoid long weekends.",
      howToReach: `Reach the nearest major railway station or airport serving ${title}, then take a regional bus or shared cab.`,
      mustVisit: [],
      offbeatSpots: [],
      localFood: [],
      worthItBuys: [],
      dayPlan: [],
    },
  };
}

async function fetchLiveWeather(cleanDest: string): Promise<WeatherResult> {
  try {
    let lat: number | null = null;
    let lon: number | null = null;

    const shortName = cleanDest.split(",")[0]?.trim() || cleanDest;
    const geoUrls = [
      `[https://geocoding-api.open-meteo.com/v1/search?name=$](https://geocoding-api.open-meteo.com/v1/search?name=$){encodeURIComponent(
        shortName
      )}&count=1&language=en&format=json&countryCode=IN`,
      `[https://geocoding-api.open-meteo.com/v1/search?name=$](https://geocoding-api.open-meteo.com/v1/search?name=$){encodeURIComponent(
        cleanDest
      )}&count=1&language=en&format=json`,
    ];

    for (const url of geoUrls) {
      const geoRes = await fetch(url);
      if (geoRes.ok) {
        const geoData = await geoRes.json();
        const place = geoData?.results?.[0];
        if (place?.latitude != null && place?.longitude != null) {
          lat = Number(place.latitude);
          lon = Number(place.longitude);
          break;
        }
      }
    }

    if (lat === null || lon === null) return null;

    const wxRes = await fetch(
      `[https://api.open-meteo.com/v1/forecast?latitude=$](https://api.open-meteo.com/v1/forecast?latitude=$){lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,weather_code&timezone=auto`
    );
    if (!wxRes.ok) return null;
    const wxData = await wxRes.json();
    const cur = wxData?.current;
    if (!cur) return null;

    const codeMap: Record<number, string> = {
      0: "Clear sky",
      1: "Mainly clear",
      2: "Partly cloudy",
      3: "Overcast",
      45: "Foggy",
      48: "Rime fog",
      51: "Light drizzle",
      61: "Light rain",
      63: "Moderate rain",
      65: "Heavy rain",
      71: "Light snow",
      73: "Moderate snow",
      80: "Rain showers",
      95: "Thunderstorm",
    };

    return {
      tempC: Math.round(cur.temperature_2m),
      windKmh: Math.round(cur.wind_speed_10m),
      summary: codeMap[cur.weather_code] || "Current conditions",
    };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const {
      destination,
      days,
      budget,
      vibe,
      allowFallback,
      userEmail,
    } = await req.json();

    const isOwner = isUnlimitedUser(userEmail);

    if (!isOwner) {
      const { allowed } = checkRateLimit(ip);
      if (!allowed) {
        return NextResponse.json(
          {
            error:
              "You've reached your daily limit of 3 guides. Reopen your previous guides below or come back tomorrow!",
          },
          { status: 429 }
        );
      }
    }

    const cleanDest = (destination || "").trim().replace(/\s+/g, " ");

    if (!cleanDest) {
      return NextResponse.json(
        { error: "Please enter a destination." },
        { status: 400 }
      );
    }

    const dayCount = Math.min(Math.max(Number(days) || 4, 1), 21);
    const budgetLabel = (budget || "Moderate").trim().replace(/\s+/g, " ");
    const vibeLabel = (vibe || "Slow Travel & Zero Crowds")
      .trim()
      .replace(/\s+/g, " ");

    const slug = toSlug(cleanDest);
    const cacheKey = `v3|${norm(cleanDest)}|${dayCount}|${norm(
      budgetLabel
    )}|${norm(vibeLabel)}`;
    const baseKey = `base:v3|${norm(cleanDest)}|${norm(budgetLabel)}|${norm(
      vibeLabel
    )}`;

    // 1. Check Supabase exact cache + base cache + live weather in parallel
    const [cacheRes, baseRes, weather] = await Promise.all([
      supabase
        .from("cached_guides")
        .select("*")
        .eq("cache_key", cacheKey)
        .maybeSingle(),
      supabase
        .from("cached_guides")
        .select("guide")
        .eq("cache_key", baseKey)
        .maybeSingle(),
      fetchLiveWeather(cleanDest),
    ]);

    const cachedDayPlan = Array.isArray(cacheRes.data?.guide?.dayPlan)
      ? cacheRes.data.guide.dayPlan
      : [];

    if (cacheRes.data?.guide && cachedDayPlan.length === dayCount) {
      if (!isOwner) recordUsage(ip);
      return NextResponse.json({
        guide: cacheRes.data.guide,
        sources: cacheRes.data.sources || [],
        weather,
        fromCache: true,
        isFallback: false,
        cacheKey,
      });
    }

    // 2. Check curated destinations table if present
    const destRes = await supabase
      .from("destinations")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    let guide: GuidePayload | null = null;
    let sources: string[] = [];

    if (destRes.data) {
      const spotsRes = await supabase
        .from("spots")
        .select("*")
        .eq("destination_slug", slug);

      const rows = spotsRes.data || [];
      const mustVisit = rows
        .filter((r) => r.category === "must_visit")
        .map((r) => `${r.name} — ${r.note}`);
      const offbeatSpots = rows
        .filter((r) => r.category === "offbeat")
        .map((r) => `${r.name} — ${r.note}`);
      const localFood = rows
        .filter((r) => r.category === "food")
        .map((r) => `${r.name} — ${r.note}`);
      const worthItBuys = rows
        .filter((r) => r.category === "buy")
        .map((r) => `${r.name} — ${r.note}`);

      guide = {
        destination: destRes.data.name || cleanDest,
        summary:
          destRes.data.summary ||
          `Curated ${vibeLabel.toLowerCase()} guide for ${cleanDest} (${budgetLabel} budget).`,
        bestTime:
          destRes.data.best_time ||
          "Shoulder months for calmer trails and better stay availability.",
        crowdLevel:
          destRes.data.crowd_level ||
          "Low to Moderate — start early to avoid midday clusters.",
        howToReach:
          destRes.data.how_to_reach ||
          "Use the nearest railhead or major bus hub, then book local transport before sunset.",
        mustVisit,
        offbeatSpots,
        localFood,
        worthItBuys,
        dayPlan: buildDayPlan(
          destRes.data.name || cleanDest,
          dayCount,
          vibeLabel,
          mustVisit,
          offbeatSpots,
          localFood
        ),
      };
      sources = ["Two by Trail Curated DB"];
    } else {
      const vibeDirective = getVibeDirective(vibeLabel);
      const baseGuide = (baseRes.data?.guide || null) as GuidePayload | null;
      const openRouterTimeout = allowFallback ? 8000 : 15000;

      // 3a. Fast path: if we already have a cached base guide for this destination/budget/vibe,
      // only ask AI to build the dayPlan for the requested dayCount (e.g., 2 -> 5 days).
      if (baseGuide && Array.isArray(baseGuide.mustVisit)) {
        const deltaPrompt = `You are Two by Trail, a specialist travel planner for India.
Build ONLY a ${dayCount}-day itinerary ("dayPlan") for "${
          baseGuide.destination || cleanDest
        }" (${budgetLabel} budget, vibe: "${vibeLabel}").

VIBE PRIORITY RULES:
${vibeDirective}

Verified destination data (do NOT rewrite static fields, only use these places + realistic nearby excursions for longer trips):
${JSON.stringify({
  mustVisit: baseGuide.mustVisit,
  offbeatSpots: baseGuide.offbeatSpots,
  localFood: baseGuide.localFood,
  howToReach: baseGuide.howToReach,
})}

Return ONLY valid JSON:
{
  "dayPlan": [
    { "day": "Day 1", "plan": "Timed schedule string with morning, midday rest, and evening blocks" }
  ]
}
Exact count required: ${dayCount} items.`;

        const deltaRaw =
          (await generateWithGemini(deltaPrompt)) ||
          (await generateWithOpenRouter(deltaPrompt, openRouterTimeout));
        const deltaParsed = deltaRaw
          ? safeParseJson<{ dayPlan?: DayPlanItem[] }>(deltaRaw)
          : null;

        if (
          deltaParsed?.dayPlan &&
          Array.isArray(deltaParsed.dayPlan) &&
          deltaParsed.dayPlan.length === dayCount
        ) {
          guide = {
            ...baseGuide,
            destination: baseGuide.destination || cleanDest,
            dayPlan: deltaParsed.dayPlan,
          };
          sources = ["Two by Trail AI (Base + Delta)"];
        }
      }

      // 3b. Full generation via Gemini -> OpenRouter
      if (!guide) {
        const prompt = `You are Two by Trail, a specialist travel planner for India.
Create a deeply practical, real-world travel guide for "${cleanDest}" (${dayCount} days, ${budgetLabel} budget, vibe: "${vibeLabel}").

VIBE PRIORITY RULES (OBEY STRICTLY — REORDER AND SWAP PLACES TO MATCH THIS VIBE):
${vibeDirective}

QUALITY RULES:
1. SUMMARY: 2–3 crisp sentences of real history, identity, and why it fits "${vibeLabel}". NO Wikipedia population/area stats and NO cut-off sentences.
2. BEST TIME & CROWD LEVEL: Name exact ideal months, specific weekdays to avoid (e.g., Mondays at major Shiva temples), and 1 major festival to experience or avoid based on the vibe.
3. HOW TO REACH: Name the EXACT nearest railway station + distance (km), EXACT nearest airport + IATA code + distance (km), and local transit options for a ${budgetLabel} budget.
4. MUST VISIT & OFFBEAT SPOTS: Every item MUST be a REAL named place in/near ${cleanDest} (NEVER write generic placeholders like "old town", "main viewpoint", or "secondary village lanes"). If ${cleanDest} is a large state (like Assam), pick ONE cohesive ${dayCount}-day route cluster instead of treating the state as one town.
5. LOCAL FOOD & WORTH-IT BUYS: Name REAL local dishes and authentic local crafts/specialties.
6. DAY PLAN: Return exactly ${dayCount} items in "dayPlan". Each "plan" MUST use realistic time blocks (e.g., "06:00 AM – 08:30 AM"), group nearby places geographically, and include a midday lunch & rest window.

Return ONLY valid JSON with these exact keys:
{
  "destination": "Properly spelled destination name",
  "summary": "string",
  "bestTime": "string",
  "crowdLevel": "string",
  "howToReach": "string",
  "mustVisit": ["Place Name — concise practical tip"],
  "offbeatSpots": ["Place Name — concise practical tip"],
  "localFood": ["Dish Name — where/when to try it"],
  "worthItBuys": ["Craft/Item Name — where to buy authentically"],
  "dayPlan": [
    { "day": "Day 1", "plan": "Timed schedule string with morning, midday rest, and evening blocks" }
  ]
}`;

        const raw =
          (await generateWithGemini(prompt)) ||
          (await generateWithOpenRouter(prompt, openRouterTimeout));

        if (raw) {
          guide = parseGuideJson(raw);
        }

        if (guide) {
          sources = ["Two by Trail AI"];
        }
      }

      if (!guide) {
        if (allowFallback) {
          const fallback = await fetchWikivoyageFallback(
            cleanDest,
            dayCount,
            vibeLabel
          );
          return NextResponse.json({
            guide: fallback.guide,
            sources: [fallback.source],
            weather,
            fromCache: false,
            isFallback: true,
            cacheKey,
          });
        }

        return NextResponse.json(
          {
            error:
              "Our live trail researcher is briefly busy right now. Please tap Generate Guide again in a few seconds.",
          },
          { status: 503 }
        );
      }
    }

    // Save verified AI/Curated guide (exact key + reusable base key) to Supabase cache
    const isValidDayCount =
      Array.isArray(guide.dayPlan) && guide.dayPlan.length === dayCount;

    if (isValidDayCount) {
      const nowIso = new Date().toISOString();
      const basePayload: GuidePayload = {
        destination: guide.destination || cleanDest,
        summary: guide.summary,
        bestTime: guide.bestTime,
        crowdLevel: guide.crowdLevel,
        howToReach: guide.howToReach,
        mustVisit: guide.mustVisit || [],
        offbeatSpots: guide.offbeatSpots || [],
        localFood: guide.localFood || [],
        worthItBuys: guide.worthItBuys || [],
        dayPlan: [],
      };

      const { error: upsertError } = await supabase.from("cached_guides").upsert(
        [
          {
            cache_key: cacheKey,
            destination: guide.destination || cleanDest,
            guide,
            sources,
            updated_at: nowIso,
          },
          {
            cache_key: baseKey,
            destination: guide.destination || cleanDest,
            guide: basePayload,
            sources,
            updated_at: nowIso,
          },
        ],
        { onConflict: "cache_key" }
      );

      if (upsertError) {
        console.error("cached_guides upsert failed:", upsertError);
      }
    }

    if (!isOwner) recordUsage(ip);

    return NextResponse.json({
      guide,
      sources,
      weather,
      fromCache: false,
      isFallback: false,
      cacheKey,
    });
  } catch (err) {
    console.error("Plan API error:", err);
    return NextResponse.json(
      { error: "Could not build the guide right now. Please try again." },
      { status: 500 }
    );
  }
}