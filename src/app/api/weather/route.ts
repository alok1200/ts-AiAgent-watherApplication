/**
 * GET /api/weather?lat=<lat>&lon=<lon>
 *
 * Fetches the full weather forecast (current + hourly + daily)
 * from Open-Meteo for the given coordinates. Returns the raw
 * response with a stable shape that the frontend can consume
 * without further transformation.
 */
import { NextResponse } from "next/server";
import type { WeatherResponse } from "@/types/weather";
import { fetchWithRetry } from "@/lib/weather/fetch-retry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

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

  const url = new URL(FORECAST_URL);
  url.searchParams.set("latitude", lat.toString());
  url.searchParams.set("longitude", lon.toString());

  // Current conditions
  url.searchParams.set(
    "current",
    [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "rain",
      "showers",
      "snowfall",
      "weather_code",
      "cloud_cover",
      "pressure_msl",
      "surface_pressure",
      "wind_speed_10m",
      "wind_direction_10m",
      "wind_gusts_10m",
    ].join(",")
  );

  // Hourly forecast (48h is plenty for the UI)
  url.searchParams.set(
    "hourly",
    [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation_probability",
      "precipitation",
      "weather_code",
      "cloud_cover",
      "wind_speed_10m",
      "uv_index",
      "is_day",
    ].join(",")
  );

  // 7-day daily forecast
  url.searchParams.set(
    "daily",
    [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "apparent_temperature_max",
      "apparent_temperature_min",
      "sunrise",
      "sunset",
      "uv_index_max",
      "precipitation_sum",
      "precipitation_probability_max",
      "wind_speed_10m_max",
    ].join(",")
  );

  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set("wind_speed_unit", "kmh");
  url.searchParams.set("temperature_unit", "celsius");
  url.searchParams.set("precipitation_unit", "mm");

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const res = await fetchWithRetry(
      url,
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
        // Always fetch fresh data — weather changes quickly.
        cache: "no-store",
      },
      { retries: 2 }
    );
    clearTimeout(timeout);

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return NextResponse.json(
        { error: `Weather service returned ${res.status}`, detail: text },
        { status: 502 }
      );
    }

    const data = (await res.json()) as WeatherResponse;
    return NextResponse.json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Weather fetch failed: ${message}` },
      { status: 500 }
    );
  }
}
