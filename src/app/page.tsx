"use client";

/**
 * Dashboard — the single-page weather application.
 *
 * Layout:
 *   - Sticky header with logo, search, and theme toggle
 *   - Two-column grid on large screens:
 *       left  → weather hero + stats + hourly + daily + charts
 *       right → AI chat panel (sticky on desktop)
 *   - Single column on mobile/tablet, chat below weather
 *
 * State:
 *   - `location` — the currently selected GeoLocation (defaults
 *     to Mumbai so the dashboard is never empty on first load)
 *   - `useWeather(location)` — fetches + caches the weather context
 *   - `useChat()` — owns the conversation
 */
import { useCallback, useEffect, useState } from "react";
import { CloudSun, AlertCircle, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { GeoLocation } from "@/types/weather";
import { useWeather } from "@/hooks/use-weather";
import { useChat } from "@/hooks/use-chat";
import { SearchBar } from "@/components/weather/search-bar";
import { ThemeToggle } from "@/components/weather/theme-toggle";
import { CurrentWeather } from "@/components/weather/current-weather";
import { WeatherStats } from "@/components/weather/weather-stats";
import { HourlyForecast } from "@/components/weather/hourly-forecast";
import { DailyForecast } from "@/components/weather/daily-forecast";
import { WeatherCharts } from "@/components/weather/weather-charts";
import { WeatherSkeleton } from "@/components/weather/weather-skeleton";
import { WeatherBackground } from "@/components/weather/weather-background";
import { ChatPanel } from "@/components/chat/chat-panel";
import { Button } from "@/components/ui/button";

// Default city — Mumbai, India. The dashboard is never empty.
const DEFAULT_LOCATION: GeoLocation = {
  id: 1275339,
  name: "Mumbai",
  latitude: 19.076,
  longitude: 72.8777,
  country: "India",
  admin1: "Maharashtra",
};

export default function DashboardPage() {
  const [location, setLocation] = useState<GeoLocation>(DEFAULT_LOCATION);
  const { data, loading, error, refetch } = useWeather(location);
  const { messages, sending, error: chatError, send, reset } = useChat();

  const handleSelect = useCallback((loc: GeoLocation) => {
    setLocation(loc);
  }, []);

  // Re-render the background when the weather code changes.
  const weatherCode = data?.current.weather_code ?? 0;
  const isDay = data?.current.is_day === 1;

  return (
    <div className="relative min-h-screen flex flex-col">
      <WeatherBackground weatherCode={weatherCode} isDay={isDay} />

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/40 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-sm">
              <CloudSun className="h-5 w-5" />
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-semibold leading-tight">Sky</div>
              <div className="text-[11px] text-muted-foreground leading-tight">
                AI Weather Agent
              </div>
            </div>
          </div>

          <div className="flex-1 max-w-xl">
            <SearchBar onSelect={handleSelect} current={location} />
          </div>

          <ThemeToggle />
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_400px]">
          {/* Left column — weather */}
          <div className="space-y-6 min-w-0">
            <AnimatePresence mode="wait">
              {loading && !data && (
                <motion.div
                  key="skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <WeatherSkeleton />
                </motion.div>
              )}

              {error && !data && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass flex flex-col items-center gap-3 rounded-3xl p-8 text-center"
                >
                  <AlertCircle className="h-10 w-10 text-destructive" />
                  <div>
                    <h3 className="text-lg font-semibold">Couldn&apos;t load weather</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{error}</p>
                  </div>
                  <Button onClick={refetch} variant="outline" size="sm">
                    <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                    Try again
                  </Button>
                </motion.div>
              )}

              {data && (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <CurrentWeather ctx={data} />
                  <WeatherStats ctx={data} />
                  <HourlyForecast ctx={data} />
                  <DailyForecast ctx={data} />
                  <WeatherCharts ctx={data} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right column — chat (sticky on desktop) */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <ChatPanel
              messages={messages}
              sending={sending}
              weather={data}
              onSend={(text) => send(text, data)}
              onReset={reset}
              error={chatError}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-border/40 bg-background/60 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-muted-foreground sm:px-6">
          <p>
            Data from{" "}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Open-Meteo
            </a>{" "}
            · AI powered by GLM · Built with Next.js, TypeScript &amp; Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}
