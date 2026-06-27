"use client";

/**
 * HourlyForecast — horizontally-scrollable next-24h forecast.
 *
 * Each tile shows the hour, an emoji for the weather code, the
 * temperature, and the rain probability. We slice from "now"
 * forward so the user only sees upcoming hours.
 */
import { motion } from "framer-motion";
import type { WeatherContext } from "@/types/weather";
import { getWeatherCodeInfo } from "@/lib/weather/codes";
import {
  formatHourCompact,
  formatPercent,
  formatTemp,
  parseIsoLocal,
} from "@/lib/weather/format";

interface Props {
  ctx: WeatherContext;
}

export function HourlyForecast({ ctx }: Props) {
  const { hourly } = ctx;
  const now = Date.now();

  // Find the first hour index that is >= now.
  let startIdx = 0;
  for (let i = 0; i < hourly.time.length; i++) {
    if (parseIsoLocal(hourly.time[i]).getTime() >= now - 3600_000) {
      startIdx = i;
      break;
    }
  }

  const tiles = hourly.time.slice(startIdx, startIdx + 24).map((t, i) => {
    const idx = startIdx + i;
    const info = getWeatherCodeInfo(
      hourly.weather_code[idx] ?? 0,
      (hourly.is_day[idx] ?? 1) === 1
    );
    return {
      time: t,
      temp: hourly.temperature_2m[idx],
      rainProb: hourly.precipitation_probability[idx] ?? 0,
      emoji: info.emoji,
      isNow: i === 0,
    };
  });

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Next 24 Hours
      </h2>
      <div className="no-scrollbar -mx-1 overflow-x-auto px-1 pb-2">
        <div className="flex gap-2">
          {tiles.map((t, i) => (
            <motion.div
              key={t.time}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(i * 0.02, 0.3) }}
              className={`flex w-16 shrink-0 flex-col items-center gap-1.5 rounded-2xl px-2 py-3 transition-colors ${
                t.isNow ? "glass-strong ring-1 ring-primary/30" : "glass"
              }`}
            >
              <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {t.isNow ? "Now" : formatHourCompact(t.time)}
              </span>
              <span className="text-xl">{t.emoji}</span>
              <span className="text-sm font-semibold">{formatTemp(t.temp)}</span>
              <span className="flex items-center gap-0.5 text-[10px] text-sky-500 dark:text-sky-400">
                <span>💧</span>
                {formatPercent(t.rainProb)}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
