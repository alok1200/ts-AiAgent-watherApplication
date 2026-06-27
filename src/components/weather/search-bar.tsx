"use client";

/**
 * SearchBar — city autocomplete + GPS button.
 *
 * Uses the `useGeocode` hook for debounced autocomplete and
 * `useGeolocation` for the GPS button. Renders a dropdown of
 * candidate cities; clicking one calls `onSelect`.
 */
import { useEffect, useRef, useState } from "react";
import { MapPin, Search, Loader2, X, LocateFixed } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { GeoLocation } from "@/types/weather";
import { useGeocode } from "@/hooks/use-geocode";
import { useGeolocation } from "@/hooks/use-geolocation";
import { formatLocationName } from "@/lib/weather/format";

interface Props {
  onSelect: (loc: GeoLocation) => void;
  current?: GeoLocation | null;
}

export function SearchBar({ onSelect, current }: Props) {
  const [query, setQuery] = useState("");
  const [dismissed, setDismissed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { results, loading } = useGeocode(query);
  const { locating, request } = useGeolocation();

  // Derive the open state from the current query + results. We also
  // track a "dismissed" flag so clicking outside or selecting a city
  // can collapse the dropdown until the user types again.
  const trimmed = query.trim();
  const open =
    !dismissed && trimmed.length >= 2 && (results.length > 0 || loading);

  // Close dropdown when clicking outside the search container.
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setDismissed(true);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Update the query and re-open the dropdown in one event handler
  // (no setState-in-effect).
  function handleQueryChange(value: string) {
    setQuery(value);
    if (dismissed) setDismissed(false);
  }

  function handleSelect(loc: GeoLocation) {
    onSelect(loc);
    setQuery("");
    setDismissed(true);
    inputRef.current?.blur();
  }

  async function handleGps() {
    const loc = await request();
    if (loc) onSelect(loc);
  }

  function handleClear() {
    setQuery("");
    inputRef.current?.focus();
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="glass flex items-center gap-2 rounded-full px-4 py-2.5 shadow-sm transition-shadow focus-within:shadow-md">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder={current ? `Search city... (currently ${current.name})` : "Search city..."}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          aria-label="Search for a city"
          autoComplete="off"
        />

        {query && (
          <button
            onClick={handleClear}
            className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Clear search"
            type="button"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {loading && (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />
        )}

        <div className="mx-1 h-5 w-px bg-border" />

        <button
          onClick={handleGps}
          disabled={locating}
          className="flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          aria-label="Use my location"
          type="button"
          title="Use my location"
        >
          {locating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LocateFixed className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">GPS</span>
        </button>
      </div>

      <AnimatePresence>
        {open && (results.length > 0 || (loading && query.trim().length >= 2)) && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="glass-strong absolute z-50 mt-2 w-full overflow-hidden rounded-2xl shadow-xl"
          >
            <ul className="pretty-scroll max-h-72 overflow-y-auto py-1">
              {results.map((loc) => (
                <li key={`${loc.id}-${loc.latitude}`}>
                  <button
                    type="button"
                    onClick={() => handleSelect(loc)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-accent"
                  >
                    <MapPin className="h-4 w-4 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {loc.name}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {[loc.admin1, loc.country].filter(Boolean).join(", ") || "Unknown region"}
                      </div>
                    </div>
                  </button>
                </li>
              ))}
              {loading && results.length === 0 && (
                <li className="px-4 py-3 text-sm text-muted-foreground">
                  Searching...
                </li>
              )}
              {!loading && results.length === 0 && query.trim().length >= 2 && (
                <li className="px-4 py-3 text-sm text-muted-foreground">
                  No cities found for &ldquo;{query}&rdquo;.
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
