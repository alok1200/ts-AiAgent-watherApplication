/**
 * WMO weather-code interpretation table.
 *
 * Open-Meteo returns numeric `weather_code` values defined by the
 * World Meteorological Organization. This module maps each code to
 * a human-readable label, an emoji, a Lucide icon name, the Tailwind
 * gradient used by the hero card, and a broad category used by the
 * animated background layer.
 *
 * Reference: https://open-meteo.com/en/docs (WMO Weather interpretation codes)
 */
import type { WeatherCodeInfo } from "@/types/weather";

const CLEAR_DAY = "from-amber-300 via-orange-300 to-rose-300";
const CLEAR_NIGHT = "from-indigo-900 via-slate-800 to-slate-900";
const CLOUDY_GRADIENT = "from-slate-400 via-slate-500 to-slate-600";
const FOG_GRADIENT = "from-slate-300 via-slate-400 to-slate-500";
const DRIZZLE_GRADIENT = "from-sky-400 via-cyan-400 to-teal-400";
const RAIN_GRADIENT = "from-slate-500 via-sky-600 to-slate-700";
const SNOW_GRADIENT = "from-sky-100 via-slate-200 to-slate-400";
const THUNDER_GRADIENT = "from-slate-700 via-indigo-800 to-slate-900";

const TABLE: Record<number, WeatherCodeInfo> = {
  0: { label: "Clear sky", emoji: "☀️", icon: "Sun", gradient: CLEAR_DAY, category: "clear" },
  1: { label: "Mainly clear", emoji: "🌤️", icon: "Sun", gradient: CLEAR_DAY, category: "clear" },
  2: { label: "Partly cloudy", emoji: "⛅", icon: "CloudSun", gradient: "from-amber-200 via-sky-300 to-slate-400", category: "cloudy" },
  3: { label: "Overcast", emoji: "☁️", icon: "Cloud", gradient: CLOUDY_GRADIENT, category: "cloudy" },
  45: { label: "Fog", emoji: "🌫️", icon: "CloudFog", gradient: FOG_GRADIENT, category: "fog" },
  48: { label: "Depositing rime fog", emoji: "🌫️", icon: "CloudFog", gradient: FOG_GRADIENT, category: "fog" },
  51: { label: "Light drizzle", emoji: "🌦️", icon: "CloudDrizzle", gradient: DRIZZLE_GRADIENT, category: "drizzle" },
  53: { label: "Moderate drizzle", emoji: "🌦️", icon: "CloudDrizzle", gradient: DRIZZLE_GRADIENT, category: "drizzle" },
  55: { label: "Dense drizzle", emoji: "🌧️", icon: "CloudDrizzle", gradient: DRIZZLE_GRADIENT, category: "drizzle" },
  56: { label: "Light freezing drizzle", emoji: "🌧️", icon: "CloudDrizzle", gradient: DRIZZLE_GRADIENT, category: "drizzle" },
  57: { label: "Dense freezing drizzle", emoji: "🌧️", icon: "CloudDrizzle", gradient: DRIZZLE_GRADIENT, category: "drizzle" },
  61: { label: "Slight rain", emoji: "🌧️", icon: "CloudRain", gradient: RAIN_GRADIENT, category: "rain" },
  63: { label: "Moderate rain", emoji: "🌧️", icon: "CloudRain", gradient: RAIN_GRADIENT, category: "rain" },
  65: { label: "Heavy rain", emoji: "🌧️", icon: "CloudRainWind", gradient: RAIN_GRADIENT, category: "rain" },
  66: { label: "Light freezing rain", emoji: "🌧️", icon: "CloudRain", gradient: RAIN_GRADIENT, category: "rain" },
  67: { label: "Heavy freezing rain", emoji: "🌧️", icon: "CloudRainWind", gradient: RAIN_GRADIENT, category: "rain" },
  71: { label: "Slight snowfall", emoji: "🌨️", icon: "CloudSnow", gradient: SNOW_GRADIENT, category: "snow" },
  73: { label: "Moderate snowfall", emoji: "🌨️", icon: "CloudSnow", gradient: SNOW_GRADIENT, category: "snow" },
  75: { label: "Heavy snowfall", emoji: "❄️", icon: "CloudSnow", gradient: SNOW_GRADIENT, category: "snow" },
  77: { label: "Snow grains", emoji: "❄️", icon: "CloudSnow", gradient: SNOW_GRADIENT, category: "snow" },
  80: { label: "Slight rain showers", emoji: "🌦️", icon: "CloudRain", gradient: RAIN_GRADIENT, category: "rain" },
  81: { label: "Moderate rain showers", emoji: "🌧️", icon: "CloudRain", gradient: RAIN_GRADIENT, category: "rain" },
  82: { label: "Violent rain showers", emoji: "⛈️", icon: "CloudRainWind", gradient: RAIN_GRADIENT, category: "rain" },
  85: { label: "Slight snow showers", emoji: "🌨️", icon: "CloudSnow", gradient: SNOW_GRADIENT, category: "snow" },
  86: { label: "Heavy snow showers", emoji: "❄️", icon: "CloudSnow", gradient: SNOW_GRADIENT, category: "snow" },
  95: { label: "Thunderstorm", emoji: "⛈️", icon: "CloudLightning", gradient: THUNDER_GRADIENT, category: "thunderstorm" },
  96: { label: "Thunderstorm with slight hail", emoji: "⛈️", icon: "CloudLightning", gradient: THUNDER_GRADIENT, category: "thunderstorm" },
  99: { label: "Thunderstorm with heavy hail", emoji: "⛈️", icon: "CloudLightning", gradient: THUNDER_GRADIENT, category: "thunderstorm" },
};

const FALLBACK: WeatherCodeInfo = {
  label: "Unknown",
  emoji: "🌡️",
  icon: "CloudOff",
  gradient: CLOUDY_GRADIENT,
  category: "cloudy",
};

/**
 * Look up the descriptor for a WMO weather code.
 * Falls back to a generic descriptor for unmapped codes.
 */
export function getWeatherCodeInfo(code: number, isDay = true): WeatherCodeInfo {
  const info = TABLE[code] ?? FALLBACK;
  // Use a darker gradient at night for clear skies.
  if (code === 0 && !isDay) {
    return { ...info, gradient: CLEAR_NIGHT, emoji: "🌙", icon: "Moon" };
  }
  if ((code === 1 || code === 2) && !isDay) {
    return { ...info, gradient: CLEAR_NIGHT, emoji: "🌙", icon: "Moon" };
  }
  return info;
}

/** Convert a 0-360° wind direction to a 16-point compass label. */
export function windDirectionToCompass(deg: number): string {
  const directions = [
    "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
    "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
  ];
  const idx = Math.round(deg / 22.5) % 16;
  return directions[idx];
}

/** Convert US AQI to a descriptive label and color tailwind class. */
export function describeAqi(aqi: number): { label: string; color: string } {
  if (aqi <= 50) return { label: "Good", color: "text-emerald-500" };
  if (aqi <= 100) return { label: "Moderate", color: "text-yellow-500" };
  if (aqi <= 150) return { label: "Unhealthy (Sensitive)", color: "text-orange-500" };
  if (aqi <= 200) return { label: "Unhealthy", color: "text-red-500" };
  if (aqi <= 300) return { label: "Very Unhealthy", color: "text-purple-500" };
  return { label: "Hazardous", color: "text-rose-700" };
}

/** Map a UV index to a risk label and color. */
export function describeUv(uv: number): { label: string; color: string } {
  if (uv < 3) return { label: "Low", color: "text-emerald-500" };
  if (uv < 6) return { label: "Moderate", color: "text-yellow-500" };
  if (uv < 8) return { label: "High", color: "text-orange-500" };
  if (uv < 11) return { label: "Very High", color: "text-red-500" };
  return { label: "Extreme", color: "text-purple-600" };
}
