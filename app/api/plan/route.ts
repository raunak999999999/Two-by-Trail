import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

type DayPlanItem = {
  day: string;
  plan: string;
};

type WeatherInfo = {
  tempC: number;
  windKmh: number;
  summary: string;
};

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

async function fetchLiveWeather(cleanDest: string): Promise<WeatherInfo | null> {
  try {
    let lat: number | null = null;
    let lon: number | null = null;

    // 1. Try Open-Meteo geocoding first (full string, then before any comma)
    const queries = [cleanDest];
    const shortName = cleanDest.split(",")[0]?.trim();
    if (shortName && shortName !== cleanDest) {
      queries.push(shortName);
    }

    for (const q of queries) {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          q
        )}&count=1&language=en&format=json`
      );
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

    // 2. Fallback to OpenStreetMap Nominatim (valleys, regions, & offbeat spots)
    if (lat === null || lon === null) {
      const nomRes = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
          cleanDest
        )}`,
        {
          headers: { "User-Agent": "TwoByTrail/1.0 (travel planner)" },
        }
      );
      if (nomRes.ok) {
        const arr = await nomRes.json();
        if (Array.isArray(arr) && arr[0]?.lat && arr[0]?.lon) {
          lat = Number(arr[0].lat);
          lon = Number(arr[0].lon);
        }
      }
    }

    if (lat === null || lon === null) return null;

    // 3. Fetch current weather from Open-Meteo using those coordinates
    const wxRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m,weather_code&timezone=auto`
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

async function fetchPublicSummary(cleanDest: string): Promise<{
  title: string;
  summary: string;
}> {
  try {
    const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      cleanDest
    )}`;
    const res = await fetch(wikiUrl, {
      headers: { "User-Agent": "TwoByTrail/1.0 (travel planner)" },
      next: { revalidate: 86400 },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.extract) {
        return {
          title: data.title || cleanDest,
          summary: String(data.extract).slice(0, 320).trim(),
        };
      }
    }
  } catch {
    // ignore wiki errors
  }

  try {
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
      cleanDest
    )}`;
    const res = await fetch(nomUrl, {
      headers: { "User-Agent": "TwoByTrail/1.0 (travel planner)" },
    });
    if (res.ok) {
      const arr = await res.json();
      if (Array.isArray(arr) && arr[0]?.display_name) {
        return {
          title: cleanDest,
          summary: `${arr[0].display_name}. A quieter route tailored to a ${cleanDest} slow-travel itinerary.`,
        };
      }
    }
  } catch {
    // ignore nominatim errors
  }

  return {
    title: cleanDest,
    summary: `A grounded, unhurried travel guide for ${cleanDest}, focusing on quieter corners, local food, and realistic pacing.`,
  };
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
    const budgetLabel = (budget || "Moderate").trim().replace(/\s+/g, " ");
    const vibeLabel = (vibe || "Slow Travel & Zero Crowds")
      .trim()
      .replace(/\s+/g, " ");

    const slug = toSlug(cleanDest);
    const cacheKey = `v2|${norm(cleanDest)}|${dayCount}|${norm(
      budgetLabel
    )}|${norm(vibeLabel)}`;

    // Fetch live weather in parallel with cache lookup
    const [cacheRes, weather] = await Promise.all([
      supabase
        .from("cached_guides")
        .select("*")
        .eq("cache_key", cacheKey)
        .maybeSingle(),
      fetchLiveWeather(cleanDest),
    ]);

    if (cacheRes.data?.guide) {
      return NextResponse.json({
        guide: cacheRes.data.guide,
        sources: cacheRes.data.sources || [],
        weather,
        fromCache: true,
        cacheKey,
      });
    }

    // 2. Check curated Supabase destinations + spots
    const destRes = await supabase
      .from("destinations")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    let guide: GuidePayload;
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
      // 3. Fallback for un-seeded destinations (no AI)
      const pub = await fetchPublicSummary(cleanDest);
      const mustVisit = [
        `Old town / central heritage stretch of ${cleanDest} — best walked before 9 AM.`,
        `Main local viewpoint or waterfront in ${cleanDest} — calmest at sunrise.`,
      ];
      const offbeatSpots = [
        `Secondary village lanes outside central ${cleanDest} — quiet, local rhythm.`,
        `Late-afternoon walk away from the main bazaar in ${cleanDest}.`,
      ];
      const localFood = [
        `Regional home-style thali — ask a small family-run eatery away from the bus stand.`,
        `Evening chai and local snacks — best near the old market square.`,
      ];
      const worthItBuys = [
        `Locally crafted keepsake or spice pack — buy directly from small workshops.`,
      ];

      guide = {
        destination: pub.title,
        summary: pub.summary,
        bestTime:
          "October to March for most plains; shoulder months (Apr–Jun / Sep–Oct) for hills.",
        crowdLevel:
          "Varies by season — avoid long weekends and visit key spots early morning.",
        howToReach:
          "Reach the nearest major railway station or airport, then take a regional bus or shared cab.",
        mustVisit,
        offbeatSpots,
        localFood,
        worthItBuys,
        dayPlan: buildDayPlan(
          pub.title,
          dayCount,
          vibeLabel,
          mustVisit,
          offbeatSpots,
          localFood
        ),
      };
      sources = ["Wikipedia", "OpenStreetMap"];
    }

    // 4. Save to cached_guides
    await supabase.from("cached_guides").upsert(
      {
        cache_key: cacheKey,
        destination: cleanDest,
        guide,
        sources,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "cache_key" }
    );

    return NextResponse.json({
      guide,
      sources,
      weather,
      fromCache: false,
      cacheKey,
    });
  } catch (err) {
    console.error("Non-AI plan API error:", err);
    return NextResponse.json(
      { error: "Could not build the guide right now. Please try again." },
      { status: 500 }
    );
  }
}