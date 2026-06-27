"use client";

/**
 * WeatherStats — a responsive grid of small statistic cards
 * (humidity, wind, UV, AQI, pressure, cloud cover, etc.).
 *
 * Each card is a small glass tile with an icon, a label, a value,
 * and (where useful) a colored qualifier like "Moderate" for AQI.
 */
import { motion } from "framer-motion";
import {
  Droplets,
  Wind,
  Sun,
  Wind as WindIcon,
  Cloud,
  Gauge,
  Eye,
  Sunrise,
  Sunset,
  CloudRain,
  type LucideIcon,
} from "lucide-react";
import type { WeatherContext } from "@/types/weather";
import {
  describeAqi,
  describeUv,
  windDirectionToCompass,
} from "@/lib/weather/codes";
import {
  formatHourCompact,
  formatPercent,
  formatPressure,
  formatTemp,
  formatWind,
} from "@/lib/weather/format";

interface Props {
  ctx: WeatherContext;
}

interface StatCardData {
  icon: LucideIcon;
  label: string;
  value: string;
  /** Optional qualifier like "Moderate" for AQI. */
  qualifier?: string;
  /** Tailwind text color class for the qualifier. */
  qualifierColor?: string;
  /** Optional gradient for the icon badge. */
  badgeGradient?: string;
}

export function WeatherStats({ ctx }: Props) {
  const { current, daily, airQuality } = ctx;
  const uv = daily.uv_index_max?.[0] ?? 0;
  const uvDesc = describeUv(uv);
  const aqi = airQuality?.us_aqi;
  const aqiDesc = aqi !== undefined ? describeAqi(aqi) : null;

  const stats: StatCardData[] = [
    {
      icon: Droplets,
      label: "Humidity",
      value: formatPercent(current.relative_humidity_2m),
      qualifier: current.relative_humidity_2m > 70 ? "Humid" : current.relative_humidity_2m < 30 ? "Dry" : "Comfortable",
      badgeGradient: "from-sky-400 to-cyan-500",
    },
    {
      icon: Wind,
      label: "Wind",
      value: formatWind(current.wind_speed_10m),
      qualifier: `From ${windDirectionToCompass(current.wind_direction_10m)}`,
      badgeGradient: "from-emerald-400 to-teal-500",
    },
    {
      icon: WindIcon,
      label: "Gusts",
      value: formatWind(current.wind_gusts_10m),
      qualifier: current.wind_gusts_10m > 40 ? "Strong" : "Light",
      badgeGradient: "from-teal-400 to-emerald-500",
    },
    {
      icon: Sun,
      label: "UV Index",
      value: `${uv.toFixed(0)}`,
      qualifier: uvDesc.label,
      qualifierColor: uvDesc.color,
      badgeGradient: "from-amber-400 to-orange-500",
    },
    {
      icon: CloudRain,
      label: "Rain today",
      value: formatPercent(daily.precipitation_probability_max?.[0] ?? 0),
      qualifier: `${daily.precipitation_sum?.[0]?.toFixed(1) ?? 0} mm`,
      badgeGradient: "from-blue-400 to-indigo-500",
    },
    {
      icon: Gauge,
      label: "Pressure",
      value: formatPressure(current.pressure_msl),
      qualifier: current.pressure_msl > 1015 ? "High" : current.pressure_msl < 1005 ? "Low" : "Normal",
      badgeGradient: "from-purple-400 to-pink-500",
    },
    {
      icon: Cloud,
      label: "Cloud cover",
      value: formatPercent(current.cloud_cover),
      qualifier: current.cloud_cover > 75 ? "Overcast" : current.cloud_cover > 40 ? "Partly cloudy" : "Clear",
      badgeGradient: "from-slate-400 to-slate-600",
    },
    {
      icon: Eye,
      label: "Air quality",
      value: aqi !== undefined ? `${Math.round(aqi)} AQI` : "—",
      qualifier: aqiDesc?.label ?? "N/A",
      qualifierColor: aqiDesc?.color,
      badgeGradient: "from-rose-400 to-red-500",
    },
    {
      icon: Sunrise,
      label: "Sunrise",
      value: daily.sunrise?.[0] ? formatHourCompact(daily.sunrise[0]) : "—",
      badgeGradient: "from-orange-300 to-amber-400",
    },
    {
      icon: Sunset,
      label: "Sunset",
      value: daily.sunset?.[0] ? formatHourCompact(daily.sunset[0]) : "—",
      badgeGradient: "from-violet-400 to-purple-500",
    },
  ];

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        Weather Details
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map((s, i) => (
          <StatCard key={s.label} data={s} index={i} />
        ))}
      </div>
    </div>
  );
}

function StatCard({ data, index }: { data: StatCardData; index: number }) {
  const Icon = data.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="glass rounded-2xl p-4 transition-all hover:shadow-md hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${data.badgeGradient ?? "from-slate-400 to-slate-600"} text-white shadow-sm`}
        >
          <Icon className="h-4 w-4" />
        </div>
        {data.qualifier && (
          <span
            className={`text-[10px] font-medium uppercase tracking-wide ${data.qualifierColor ?? "text-muted-foreground"}`}
          >
            {data.qualifier}
          </span>
        )}
      </div>
      <div className="mt-3">
        <div className="text-xs text-muted-foreground">{data.label}</div>
        <div className="text-lg font-semibold tracking-tight">{data.value}</div>
      </div>
    </motion.div>
  );
}
