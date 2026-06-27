"use client";

/**
 * DailyForecast — vertical list of the next 7 days with min/max
 * temps, weather icon, and rain probability.
 *
 * Each row also shows a tiny visual temperature bar so the user
 * can spot the warmest/coldest days at a glance.
 */
import { motion } from "framer-motion";
import type { WeatherContext } from "@/types/weather";
import { getWeatherCodeInfo } from "@/lib/weather/codes";
import { formatPercent, formatWeekday, parseIsoLocal } from "@/lib/weather/format";

interface Props {
  ctx: WeatherContext;
}

export function DailyForecast({ ctx }: Props) {
  const { daily } = ctx;

  // Compute the overall min/max across the week for the bar scale.
  const allMins = daily.temperature_2m_min ?? [];
  const allMaxs = daily.temperature_2m_max ?? [];
  const weekMin = Math.min(...allMins);
  const weekMax = Math.max(...allMaxs);
  const range = Math.max(weekMax - weekMin, 1);

  const rows = daily.time.map((t, i) => {
    const info = getWeatherCodeInfo(daily.weather_code[i] ?? 0, true);
    const min = allMins[i];
    const max = allMaxs[i];
    const rainProb = daily.precipitation_probability_max?.[i] ?? 0;

    // Bar position as percentages of the week range.
    const startPct = ((min - weekMin) / range) * 100;
    const widthPct = ((max - min) / range) * 100;

    const isToday = i === 0;
    const label = isToday ? "Today" : formatWeekday(t);
    const dateLabel = parseIsoLocal(t).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });

    return {
      key: t,
      label,
      dateLabel,
      emoji: info.emoji,
      min,
      max,
      rainProb,
      startPct,
      widthPct: Math.max(widthPct, 8),
    };
  });

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        7-Day Forecast
      </h2>
      <div className="glass rounded-2xl divide-y divide-border/60">
        {rows.map((r, i) => (
          <motion.div
            key={r.key}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: i * 0.04 }}
            className="flex items-center gap-3 px-4 py-3"
          >
            {/* Day */}
            <div className="w-16 shrink-0">
              <div className="text-sm font-medium">{r.label}</div>
              <div className="text-[10px] text-muted-foreground">{r.dateLabel}</div>
            </div>

            {/* Icon + rain */}
            <div className="flex w-14 shrink-0 flex-col items-center">
              <span className="text-xl">{r.emoji}</span>
              <span className="text-[10px] text-sky-500 dark:text-sky-400">
                💧 {formatPercent(r.rainProb)}
              </span>
            </div>

            {/* Min — bar — max */}
            <div className="flex flex-1 items-center gap-2">
              <span className="w-8 text-right text-sm text-muted-foreground">
                {Math.round(r.min)}°
              </span>
              <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-orange-500"
                  style={{
                    left: `${r.startPct}%`,
                    width: `${r.widthPct}%`,
                  }}
                />
              </div>
              <span className="w-8 text-sm font-semibold">
                {Math.round(r.max)}°
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
