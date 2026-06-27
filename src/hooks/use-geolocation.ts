"use client";

/**
 * useGeolocation — wraps the browser Geolocation API in a React
 * hook with sane loading/error state. Used by the GPS button in
 * the search bar.
 *
 * The hook does NOT auto-fire on mount — it exposes a `request`
 * function so the user gesture (button click) triggers the
 * permission prompt, which is what browsers require.
 */
import { useCallback, useState } from "react";
import type { GeoLocation } from "@/types/weather";

interface UseGeolocationResult {
  locating: boolean;
  error: string | null;
  location: GeoLocation | null;
  request: () => Promise<GeoLocation | null>;
}

export function useGeolocation(): UseGeolocationResult {
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState<GeoLocation | null>(null);

  const request = useCallback((): Promise<GeoLocation | null> => {
    return new Promise((resolve) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        setError("Geolocation is not supported by this browser.");
        resolve(null);
        return;
      }

      setLocating(true);
      setError(null);

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            // Reverse-geocode so we get a friendly name.
            const res = await fetch(
              `/api/geocode?q=${latitude.toFixed(4)},${longitude.toFixed(4)}`
            );
            if (res.ok) {
              const data = (await res.json()) as { results?: GeoLocation[] };
              if (data.results && data.results.length > 0) {
                const loc = data.results[0];
                setLocation(loc);
                setLocating(false);
                resolve(loc);
                return;
              }
            }
            // Fall back to a synthetic location with the coords.
            const fallback: GeoLocation = {
              id: -1,
              name: "My location",
              latitude,
              longitude,
              country: "",
            };
            setLocation(fallback);
            setLocating(false);
            resolve(fallback);
          } catch {
            const fallback: GeoLocation = {
              id: -1,
              name: "My location",
              latitude,
              longitude,
              country: "",
            };
            setLocation(fallback);
            setLocating(false);
            resolve(fallback);
          }
        },
        (err) => {
          let message = "Couldn't get your location.";
          if (err.code === err.PERMISSION_DENIED) {
            message = "Location permission denied. Please enable it in your browser settings.";
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            message = "Location information is unavailable.";
          } else if (err.code === err.TIMEOUT) {
            message = "Location request timed out.";
          }
          setError(message);
          setLocating(false);
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
      );
    });
  }, []);

  return { locating, error, location, request };
}
