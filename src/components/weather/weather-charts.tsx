"use client";

/**
 * WeatherCharts — a tabbed Recharts panel with 4 charts:
 *   1. Temperature (next 24h)
 *   2. Rain probability (next 24h)
 *   3. Wind speed (next 24h)
 *   4. Humidity (next 24h)
 *
 * Each chart is rendered inside a glass card and uses the theme
 * tokens (chart-1..5) so it adapts to light/dark mode.
 */
import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Thermometer, CloudRain, Wind, Droplets } from "lucide-react";
import type { WeatherContext } from "@/types/weather";
import { formatHourCompact, parseIsoLocal } from "@/lib/weather/format";

type ChartKind = "temp" | "rain" | "wind" | "humidity";

const TABS: { kind: ChartKind; label: string; icon: typeof Thermometer }[] = [
  { kind: "temp", label: "Temperature", icon: Thermometer },
  { kind: "rain", label: "Rain", icon: CloudRain },
  { kind: "wind", label: "Wind", icon: Wind },
  { kind: "humidity", label: "Humidity", icon: Droplets },
];

interface Props {
  ctx: WeatherContext;
}

export function WeatherCharts({ ctx }: Props) {
  const [active, setActive] = useState<ChartKind>("temp");

  const data = useMemo(() => {
    const { hourly } = ctx;
    const now = Date.now();
    const out: Array<{
      label: string;
      temp: number;
      rain: number;
      wind: number;
      humidity: number;
    }> = [];
    for (let i = 0; i < hourly.time.length; i++) {
      const t = parseIsoLocal(hourly.time[i]).getTime();
      if (t < now - 3600_000) continue;
      if (out.length >= 24) break;
      out.push({
        label: formatHourCompact(hourly.time[i]),
        temp: Math.round(hourly.temperature_2m[i]),
        rain: Math.round(hourly.precipitation_probability[i] ?? 0),
        wind: Math.round(hourly.wind_speed_10m[i] ?? 0),
        humidity: Math.round(hourly.relative_humidity_2m[i] ?? 0),
      });
    }
    return out;
  }, [ctx]);

  return (
    <div className="glass rounded-2xl p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap gap-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = active === tab.kind;
          return (
            <button
              key={tab.kind}
              type="button"
              onClick={() => setActive(tab.kind)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {active === "temp" ? (
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                interval={3}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={{ color: "var(--muted-foreground)" }}
              />
              <Area
                type="monotone"
                dataKey="temp"
                stroke="var(--chart-1)"
                strokeWidth={2}
                fill="url(#tempGrad)"
                name="°C"
              />
            </AreaChart>
          ) : active === "rain" ? (
            <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                interval={3}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                width={32}
                domain={[0, 100]}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={{ color: "var(--muted-foreground)" }}
              />
              <Bar
                dataKey="rain"
                fill="var(--chart-2)"
                radius={[4, 4, 0, 0]}
                name="%"
              />
            </BarChart>
          ) : active === "wind" ? (
            <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                interval={3}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={{ color: "var(--muted-foreground)" }}
              />
              <Line
                type="monotone"
                dataKey="wind"
                stroke="var(--chart-4)"
                strokeWidth={2}
                dot={false}
                name="km/h"
              />
            </LineChart>
          ) : (
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="humidGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-3)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="var(--chart-3)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                interval={3}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                axisLine={false}
                tickLine={false}
                width={32}
                domain={[0, 100]}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  fontSize: 12,
                }}
                labelStyle={{ color: "var(--muted-foreground)" }}
              />
              <Area
                type="monotone"
                dataKey="humidity"
                stroke="var(--chart-3)"
                strokeWidth={2}
                fill="url(#humidGrad)"
                name="%"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
