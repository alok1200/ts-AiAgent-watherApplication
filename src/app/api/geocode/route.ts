/**
 * GET /api/geocode?q=<query>
 *
 * Proxies the Open-Meteo geocoding API and returns up to 6
 * candidate cities for the autocomplete search box.
 *
 * Why a proxy instead of calling Open-Meteo directly from the
 * browser? Two reasons:
 *   1. Centralized error handling and timeouts.
 *   2. We can post-filter results (drop features like "ADM2" that
 *      are not useful as a city search target) in one place.
 */
import { NextResponse } from "next/server";
import type { GeocodingResponse, GeoLocation } from "@/types/weather";
import { fetchWithRetry } from "@/lib/weather/fetch-retry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";

/** Feature codes that are useful as city-search results. */
const ALLOWED_FEATURES = new Set([
  "PPL", "PPLA", "PPLA2", "PPLA3", "PPLA4", "PPLC", "PPLG", "PPLS",
  "PPLX", "PPLL", "PPLF", "PPLCH",
]);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const url = new URL(GEOCODE_URL);
    url.searchParams.set("name", query);
    url.searchParams.set("count", "10");
    url.searchParams.set("language", "en");
    url.searchParams.set("format", "json");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetchWithRetry(
      url,
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      },
      { retries: 2 }
    );
    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json(
        { error: `Geocoding service returned ${res.status}` },
        { status: 502 }
      );
    }

    const data = (await res.json()) as GeocodingResponse;
    const results: GeoLocation[] = (data.results ?? []).filter(
      (r) => !r.feature_code || ALLOWED_FEATURES.has(r.feature_code)
    );

    return NextResponse.json({ results: results.slice(0, 6) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Geocoding failed: ${message}` },
      { status: 500 }
    );
  }
}
