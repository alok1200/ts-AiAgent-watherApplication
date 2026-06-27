/**
 * GET /api/air-quality?lat=<lat>&lon=<lon>
 *
 * Fetches current air-quality metrics (US AQI, PM2.5, PM10, etc.)
 * from the Open-Meteo Air Quality API.
 *
 * This endpoint is optional — the dashboard works fine without
 * air-quality data, so callers should gracefully handle a null
 * response.
 */
import { NextResponse } from "next/server";
import type { AirQualityResponse } from "@/types/weather";
import { fetchWithRetry } from "@/lib/weather/fetch-retry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const AQ_URL = "https://air-quality-api.open-meteo.com/v1/air-quality";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat") ?? "");
  const lon = parseFloat(searchParams.get("lon") ?? "");

  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return NextResponse.json(
      { error: "Missing or invalid lat/lon query parameters." },
      { status: 400 }
    );
  }

  const url = new URL(AQ_URL);
  url.searchParams.set("latitude", lat.toString());
  url.searchParams.set("longitude", lon.toString());
  url.searchParams.set(
    "current",
    [
      "european_aqi",
      "us_aqi",
      "pm10",
      "pm2_5",
      "carbon_monoxide",
      "nitrogen_dioxide",
      "sulphur_dioxide",
      "ozone",
    ].join(",")
  );
  url.searchParams.set("timezone", "auto");

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetchWithRetry(
      url,
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
        cache: "no-store",
      },
      { retries: 2 }
    );
    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json(
        { error: `Air-quality service returned ${res.status}` },
        { status: 502 }
      );
    }

    const data = (await res.json()) as AirQualityResponse;
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Air-quality fetch failed: ${message}` },
      { status: 500 }
    );
  }
}
