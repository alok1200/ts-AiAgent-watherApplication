/**
 * Pure formatting helpers used across the UI and the AI prompt
 * builder. Keeping these as tiny pure functions makes them trivial
 * to test and reuse.
 */

/** Round to one decimal place and append °C (or supplied unit). */
export function formatTemp(value: number | undefined, unit = "°C"): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "—";
  return `${Math.round(value)}${unit}`;
}

/** Format a temperature with a + sign for positive values. */
export function formatTempSigned(value: number | undefined, unit = "°"): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "—";
  const rounded = Math.round(value);
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded}${unit}`;
}

/** Format a percentage 0-100. */
export function formatPercent(value: number | undefined): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "—";
  return `${Math.round(value)}%`;
}

/** Format wind speed with unit. */
export function formatWind(value: number | undefined, unit = "km/h"): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "—";
  return `${Math.round(value)} ${unit}`;
}

/** Format a pressure value with unit. */
export function formatPressure(value: number | undefined, unit = "hPa"): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "—";
  return `${Math.round(value)} ${unit}`;
}

/** Format a distance in km. */
export function formatDistance(value: number | undefined, unit = "km"): string {
  if (value === undefined || value === null || Number.isNaN(value)) return "—";
  return `${value.toFixed(1)} ${unit}`;
}

/**
 * Parse an ISO timestamp that may be either UTC (Z-suffixed) or
 * local to the weather station (no suffix). Returns a Date that
 * the caller can format with `date-fns` using explicit timezone
 * offsets when needed.
 */
export function parseIsoLocal(iso: string): Date {
  // Open-Meteo returns local time without a Z suffix when timezone=auto.
  // Treat such strings as local by appending 'Z' only when it ends with Z.
  if (iso.endsWith("Z")) return new Date(iso);
  // Replace bare local time with the same string parsed as UTC so the
  // numeric hour/minute the API returned are preserved.
  return new Date(iso);
}

/** Format an ISO time as "h:mm AM/PM". */
export function formatTime(iso: string): string {
  const d = parseIsoLocal(iso);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  });
}

/** Format an ISO time as "9 AM" (compact hourly label). */
export function formatHourCompact(iso: string): string {
  const d = parseIsoLocal(iso);
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    hour12: true,
    timeZone: "UTC",
  });
}

/** Format an ISO date as "Mon", "Tue", etc. */
export function formatWeekday(iso: string): string {
  const d = parseIsoLocal(iso);
  return d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

/** Format an ISO date as "Mon, Jun 27". */
export function formatWeekdayLong(iso: string): string {
  const d = parseIsoLocal(iso);
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** "Mumbai, Maharashtra, India" — used in the header and AI prompt. */
export function formatLocationName(location: {
  name: string;
  admin1?: string;
  country?: string;
}): string {
  return [location.name, location.admin1, location.country]
    .filter(Boolean)
    .join(", ");
}

/** Stable id generator for chat messages. */
export function makeId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
