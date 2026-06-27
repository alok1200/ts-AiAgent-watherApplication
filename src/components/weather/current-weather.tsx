"use client";

/**
 * CurrentWeather — the big hero card showing the current
 * temperature, condition, feels-like, and a quick stats strip.
 *
 * The card uses a Tailwind gradient driven by the WMO weather
 * code so the whole hero shifts color with the conditions
 * (sunny = warm orange, rainy = slate-blue, etc).
 */
import { motion } from "framer-motion";
import {
  CloudSun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudFog,
  Sun,
  Moon,
  CloudDrizzle,
  CloudOff,
  Droplets,
  Wind,
  CloudRainWind,
  type LucideIcon,
} from "lucide-react";
import type { WeatherContext } from "@/types/weather";
import { getWeatherCodeInfo, describeUv } from "@/lib/weather/codes";
import {
  formatHourCompact,
  formatLocationName,
  formatPercent,
  formatTemp,
  formatTime,
  formatWind,
  parseIsoLocal,
} from "@/lib/weather/format";

const ICONS: Record<string, LucideIcon> = {
  Sun,
  Moon,
  CloudSun,
  Cloud,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudLightning,
  CloudFog,
  CloudDrizzle,
  CloudOff,
};

interface Props {
  ctx: WeatherContext;
}

export function CurrentWeather({ ctx }: Props) {
  const { current, location, daily } = ctx;
  const info = getWeatherCodeInfo(current.weather_code, current.is_day === 1);
  const Icon = ICONS[info.icon] ?? Cloud;
  const todayRainProb = daily.precipitation_probability_max?.[0] ?? 0;
  const uv = daily.uv_index_max?.[0] ?? 0;
  const uvDesc = describeUv(uv);

  // "Local time" — current.time is already in station-local time.
  const localTime = formatTime(current.time);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${info.gradient} p-6 sm:p-8 text-white shadow-xl`}
    >
      {/* Decorative blurred orb */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-black/10 blur-2xl" />

      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        {/* Left — temperature */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-white/80">
            <span className="inline-flex h-2 w-2 rounded-full bg-white/80 animate-pulse-soft" />
            {localTime} · {formatLocationName(location)}
          </div>

          <div className="flex items-start gap-3">
            <div className="text-7xl sm:text-8xl font-extralight leading-none tracking-tighter">
              {formatTemp(current.temperature_2m, "").replace("—", "0")}
              <span className="text-3xl align-top">°</span>
            </div>
            <Icon className="h-12 w-12 mt-2 drop-shadow" />
          </div>

          <div className="text-lg font-medium">{info.label}</div>
          <div className="text-sm text-white/80">
            Feels like {formatTemp(current.apparent_temperature)}
          </div>
        </div>

        {/* Right — quick stats */}
        <div className="grid grid-cols-2 gap-3 sm:max-w-xs sm:grid-cols-1">
          <QuickStat
            icon={Droplets}
            label="Humidity"
            value={formatPercent(current.relative_humidity_2m)}
          />
          <QuickStat
            icon={Wind}
            label="Wind"
            value={formatWind(current.wind_speed_10m)}
          />
          <QuickStat
            icon={CloudRain}
            label="Rain chance"
            value={formatPercent(todayRainProb)}
          />
          <QuickStat
            icon={Sun}
            label="UV index"
            value={`${uv.toFixed(0)} · ${uvDesc.label}`}
          />
        </div>
      </div>

      {/* Sunrise / sunset strip */}
      <div className="relative mt-6 flex items-center justify-between border-t border-white/20 pt-4 text-sm">
        <div className="flex items-center gap-2 text-white/90">
          <Sun className="h-4 w-4" />
          <span>Sunrise {daily.sunrise?.[0] ? formatHourCompact(daily.sunrise[0]) : "—"}</span>
        </div>
        <div className="flex items-center gap-2 text-white/90">
          <Moon className="h-4 w-4" />
          <span>Sunset {daily.sunset?.[0] ? formatHourCompact(daily.sunset[0]) : "—"}</span>
        </div>
      </div>
    </motion.div>
  );
}

function QuickStat({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 backdrop-blur-sm">
      <Icon className="h-4 w-4 shrink-0 text-white/90" />
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-wide text-white/70">{label}</div>
        <div className="truncate text-sm font-medium">{value}</div>
      </div>
    </div>
  );
}
