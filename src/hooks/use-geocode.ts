"use client";

/**
 * useGeocode — debounced city-autocomplete hook.
 *
 * Calls /api/geocode whenever `query` changes (after a short
 * debounce) and exposes the candidate cities plus loading/error
 * state. Used by the search bar at the top of the dashboard.
 */
import { useEffect, useRef, useState } from "react";
import type { GeoLocation } from "@/types/weather";

interface UseGeocodeResult {
  results: GeoLocation[];
  loading: boolean;
  error: string | null;
  /** Clears the result list (used when the input is cleared). */
  clear: () => void;
}

export function useGeocode(query: string, debounceMs = 250): UseGeocodeResult {
  const [results, setResults] = useState<GeoLocation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      // Cancel any in-flight request.
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(
          `/api/geocode?q=${encodeURIComponent(q)}`,
          { signal: controller.signal }
        );
        if (!res.ok) {
          throw new Error(`Geocoding failed (${res.status})`);
        }
        const data = (await res.json()) as { results?: GeoLocation[] };
        setResults(data.results ?? []);
        setError(null);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(message);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, debounceMs]);

  const clear = () => {
    setResults([]);
    setError(null);
  };

  return { results, loading, error, clear };
}
