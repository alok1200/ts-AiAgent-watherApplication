/**
 * Shared TypeScript types for the Weather AI Agent.
 *
 * These mirror the payloads returned by the Open-Meteo APIs
 * (geocoding, forecast, and air-quality) so the rest of the
 * application can stay fully typed end-to-end.
 */

/** A single geocoding search result returned by Open-Meteo. */
export interface GeoLocation {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  country_code?: string;
  admin1?: string;
  admin2?: string;
  feature_code?: string;
  timezone?: string;
  population?: number;
}

/** Response envelope from the geocoding API. */
export interface GeocodingResponse {
  results?: GeoLocation[];
  generationtime_ms?: number;
}

/** Current weather metrics block. */
export interface CurrentWeather {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  is_day: number;
  precipitation: number;
  rain: number;
  showers: number;
  snowfall: number;
  weather_code: number;
  cloud_cover: number;
  pressure_msl: number;
  surface_pressure: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  wind_gusts_10m: number;
}

/** Hourly forecast block. */
export interface HourlyForecast {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  apparent_temperature: number[];
  precipitation_probability: number[];
  precipitation: number[];
  weather_code: number[];
  cloud_cover: number[];
  wind_speed_10m: number[];
  uv_index: number[];
  is_day: number[];
}

/** Daily forecast block. */
export interface DailyForecast {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  apparent_temperature_max: number[];
  apparent_temperature_min: number[];
  sunrise: string[];
  sunset: string[];
  uv_index_max: number[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  wind_speed_10m_max: number[];
}

/** Full forecast response from Open-Meteo. */
export interface WeatherResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_units: Record<string, string>;
  current: CurrentWeather;
  hourly_units: Record<string, string>;
  hourly: HourlyForecast;
  daily_units: Record<string, string>;
  daily: DailyForecast;
}

/** Current air-quality metrics block. */
export interface CurrentAirQuality {
  time: string;
  interval: number;
  european_aqi: number;
  us_aqi: number;
  pm10: number;
  pm2_5: number;
  carbon_monoxide: number;
  nitrogen_dioxide: number;
  sulphur_dioxide: number;
  ozone: number;
}

/** Air-quality API response. */
export interface AirQualityResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  current_units: Record<string, string>;
  current: CurrentAirQuality;
}

/**
 * Aggregated weather context that the UI consumes and the AI
 * prompt builder uses to ground the assistant's answers.
 */
export interface WeatherContext {
  location: GeoLocation;
  current: CurrentWeather;
  currentUnits: Record<string, string>;
  hourly: HourlyForecast;
  hourlyUnits: Record<string, string>;
  daily: DailyForecast;
  dailyUnits: Record<string, string>;
  airQuality?: CurrentAirQuality;
  airQualityUnits?: Record<string, string>;
}

/** Sender of a chat message. */
export type ChatRole = "user" | "assistant";

/** A single chat message. */
export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: number;
  /** Optional weather snapshot attached to user messages. */
  context?: string;
}

/** Request payload sent to /api/chat. */
export interface ChatRequest {
  message: string;
  history: ChatMessage[];
  weatherContext: WeatherContext;
}

/** Response returned by /api/chat. */
export interface ChatResponse {
  reply: string;
  error?: string;
}

/** Static descriptor for a WMO weather code. */
export interface WeatherCodeInfo {
  label: string;
  /** Emoji used in compact UIs. */
  emoji: string;
  /** Lucide icon name for richer UIs. */
  icon: string;
  /** Tailwind gradient classes for the main weather card. */
  gradient: string;
  /** Short tag such as "Clear", "Cloudy", "Rainy". */
  category: "clear" | "cloudy" | "fog" | "drizzle" | "rain" | "snow" | "thunderstorm";
}
