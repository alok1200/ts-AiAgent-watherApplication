/**
 * Builds the system prompt that grounds the AI assistant in the
 * current weather context. This is the single source of truth for
 * "no hallucinated cities" — the assistant is told exactly which
 * city it is answering for and given the numbers to reason about.
 */
import type { WeatherContext } from "@/types/weather";
import { getWeatherCodeInfo } from "./codes";
import {
  formatHourCompact,
  formatLocationName,
  formatPercent,
  formatTemp,
  formatTime,
  formatWind,
  parseIsoLocal,
} from "./format";

/**
 * Produce a compact, human-readable summary of the current weather.
 * Used both as part of the system prompt and as a hover tooltip in
 * the chat UI so the user can see exactly what the assistant "knows".
 */
export function buildWeatherSummary(ctx: WeatherContext): string {
  const { location, current, daily, airQuality } = ctx;
  const info = getWeatherCodeInfo(current.weather_code, current.is_day === 1);
  const todayRainProb = daily.precipitation_probability_max?.[0] ?? 0;
  const sunrise = daily.sunrise?.[0];
  const sunset = daily.sunset?.[0];

  const lines: string[] = [];
  lines.push(`Location: ${formatLocationName(location)}`);
  lines.push(`Coordinates: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`);
  lines.push(`Local time: ${formatTime(current.time)}`);
  lines.push(`Condition: ${info.label} (${info.emoji})`);
  lines.push(`Temperature: ${formatTemp(current.temperature_2m)}`);
  lines.push(`Feels like: ${formatTemp(current.apparent_temperature)}`);
  lines.push(`Humidity: ${formatPercent(current.relative_humidity_2m)}`);
  lines.push(`Wind: ${formatWind(current.wind_speed_10m)} (gusts ${formatWind(current.wind_gusts_10m)})`);
  lines.push(`Cloud cover: ${formatPercent(current.cloud_cover)}`);
  lines.push(`Pressure: ${Math.round(current.pressure_msl)} hPa`);
  lines.push(`Precipitation now: ${current.precipitation.toFixed(1)} mm`);
  lines.push(`Chance of rain today: ${formatPercent(todayRainProb)}`);
  if (sunrise) lines.push(`Sunrise: ${formatTime(sunrise)}`);
  if (sunset) lines.push(`Sunset: ${formatTime(sunset)}`);
  lines.push(`UV index (max today): ${daily.uv_index_max?.[0]?.toFixed(1) ?? "n/a"}`);
  if (airQuality) {
    lines.push(`Air quality (US AQI): ${Math.round(airQuality.us_aqi)}`);
    lines.push(`PM2.5: ${airQuality.pm2_5.toFixed(1)} µg/m³, PM10: ${airQuality.pm10.toFixed(1)} µg/m³`);
  }
  return lines.join("\n");
}

/**
 * Build a 24-hour precipitation timeline string for the prompt so
 * the assistant can answer "will it rain today?" accurately.
 */
function buildHourlyRainTimeline(ctx: WeatherContext): string {
  const { hourly } = ctx;
  const now = Date.now();
  const next24: string[] = [];
  for (let i = 0; i < hourly.time.length; i++) {
    const t = parseIsoLocal(hourly.time[i]).getTime();
    if (t < now) continue;
    if (next24.length >= 24) break;
    const label = formatHourCompact(hourly.time[i]);
    const prob = hourly.precipitation_probability?.[i] ?? 0;
    const mm = hourly.precipitation?.[i] ?? 0;
    next24.push(`  ${label}: ${Math.round(prob)}% chance, ${mm.toFixed(1)} mm`);
  }
  return next24.join("\n");
}

/**
 * Build the full system prompt. The assistant is instructed to:
 *  - Use ONLY the provided weather data.
 *  - Never guess the city or invent numbers.
 *  - Give practical, conversational advice.
 *  - Mention data gaps explicitly.
 */
export function buildSystemPrompt(ctx: WeatherContext): string {
  const summary = buildWeatherSummary(ctx);
  const rainTimeline = buildHourlyRainTimeline(ctx);

  return `You are Sky, an AI Weather Assistant embedded in a weather dashboard.

You help the user make practical, everyday decisions based on the weather.
You are friendly, concise, and direct. Prefer 2-4 short sentences unless
the user asks for detail.

CURRENT WEATHER CONTEXT (use ONLY this data; never invent numbers or cities):
${summary}

NEXT 24 HOURS — RAIN TIMELINE:
${rainTimeline}

7-DAY FORECAST (max/min temps, °C):
${ctx.daily.time
  .map((t, i) => {
    const max = ctx.daily.temperature_2m_max?.[i];
    const min = ctx.daily.temperature_2m_min?.[i];
    const rain = ctx.daily.precipitation_probability_max?.[i] ?? 0;
    const info = getWeatherCodeInfo(ctx.daily.weather_code?.[i] ?? 0);
    const day = new Date(t).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
    return `  ${day}: ${info.label}, ${Math.round(min)}°–${Math.round(max)}°, rain ${Math.round(rain)}%`;
  })
  .join("\n")}

RULES:
1. The user's selected city is ${ctx.location.name}. If the user asks about a DIFFERENT city without providing its data, say you can only answer for ${ctx.location.name} right now and suggest they search for that city first.
2. Never guess weather values. If the data is missing or unknown, say so explicitly.
3. When the user asks "should I carry an umbrella / wear a jacket / go jogging", reason step-by-step from the numbers above and give a clear yes/no with a one-line reason.
4. Reference specific numbers (e.g. "31°C, feels like 36°C") when relevant.
5. Do not mention that you are an AI model or that you were given data. Just answer naturally as a weather assistant.
6. Keep answers short and actionable. No long preambles.
7. If the user asks something completely unrelated to weather, politely steer back to weather topics.`;
}
