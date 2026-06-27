"use client";

/**
 * useWeather — fetches the full weather context (forecast + air
 * quality) for a given GeoLocation.
 *
 * Exposes:
 *   - data: the aggregated WeatherContext (or null while loading)
 *   - loading, error, refetch
 *
 * The hook fires automatically whenever `location` changes and
 * debounces nothing — weather should feel instant when the user
 * picks a city.
 */
import { useCallback, useEffect, useState } from "react";
import type {
  AirQualityResponse,
  GeoLocation,
  WeatherContext,
  WeatherResponse,
} from "@/types/weather";

interface UseWeatherResult {
  data: WeatherContext | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useWeather(location: GeoLocation | null): UseWeatherResult {
  const [data, setData] = useState<WeatherContext | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refetchToken, setRefetchToken] = useState(0);

  const refetch = useCallback(() => setRefetchToken((t) => t + 1), []);

  useEffect(() => {
    if (!location) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    async function load() {
      if (!location) return;
      try {
        // Fetch weather and air-quality in parallel — they are independent.
        const [weatherRes, aqRes] = await Promise.allSettled([
          fetch(
            `/api/weather?lat=${location.latitude}&lon=${location.longitude}`
          ).then((r) => {
            if (!r.ok) throw new Error(`Weather HTTP ${r.status}`);
            return r.json() as Promise<WeatherResponse>;
          }),
          fetch(
            `/api/air-quality?lat=${location.latitude}&lon=${location.longitude}`
          ).then((r) => {
            if (!r.ok) throw new Error(`Air-quality HTTP ${r.status}`);
            return r.json() as Promise<AirQualityResponse>;
          }),
        ]);

        if (cancelled) return;

        if (weatherRes.status === "rejected") {
          throw weatherRes.reason;
        }

        const weather = weatherRes.value;
        const aq = aqRes.status === "fulfilled" ? aqRes.value : undefined;

        const ctx: WeatherContext = {
          location,
          current: weather.current,
          currentUnits: weather.current_units,
          hourly: weather.hourly,
          hourlyUnits: weather.hourly_units,
          daily: weather.daily,
          dailyUnits: weather.daily_units,
          airQuality: aq?.current,
          airQualityUnits: aq?.current_units,
        };

        setData(ctx);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(`Couldn't load weather for ${location.name}: ${message}`);
        setData(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [location?.id, location?.latitude, location?.longitude, refetchToken]);

  return { data, loading, error, refetch };
}
