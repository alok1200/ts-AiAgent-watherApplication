"use client";

/**
 * WeatherBackground — a fixed-position layer of subtle weather
 * animations (floating clouds, falling rain, snow, lightning)
 * that match the current conditions.
 *
 * The layer sits behind all content (z-index -10) and is purely
 * decorative. It picks the animation set from the weather code
 * category and switches between day/night palettes.
 */
import { useMemo } from "react";
import { getWeatherCodeInfo } from "@/lib/weather/codes";

interface Props {
  weatherCode: number;
  isDay: boolean;
}

interface CloudSpec {
  top: string;
  duration: string;
  delay: string;
  scale: number;
  opacity: number;
}

interface DropSpec {
  left: string;
  duration: string;
  delay: string;
}

interface FlakeSpec {
  left: string;
  duration: string;
  delay: string;
  size: number;
}

export function WeatherBackground({ weatherCode, isDay }: Props) {
  const info = getWeatherCodeInfo(weatherCode, isDay);

  // Pre-compute the randomized particle layouts once per weather
  // code change. Using useMemo keeps this stable across re-renders.
  const { clouds, drops, flakes } = useMemo(() => {
    const clouds: CloudSpec[] = Array.from({ length: 4 }).map((_, i) => ({
      top: `${10 + i * 18}%`,
      duration: `${50 + i * 15}s`,
      delay: `${-i * 12}s`,
      scale: 0.6 + Math.random() * 0.6,
      opacity: 0.3 + Math.random() * 0.3,
    }));

    const drops: DropSpec[] = Array.from({ length: 60 }).map(() => ({
      left: `${Math.random() * 100}%`,
      duration: `${0.5 + Math.random() * 0.6}s`,
      delay: `${-Math.random() * 2}s`,
    }));

    const flakes: FlakeSpec[] = Array.from({ length: 40 }).map(() => ({
      left: `${Math.random() * 100}%`,
      duration: `${4 + Math.random() * 5}s`,
      delay: `${-Math.random() * 5}s`,
      size: 4 + Math.random() * 6,
    }));

    return { clouds, drops, flakes };
  }, [weatherCode]);

  const showClouds =
    info.category === "clear" ||
    info.category === "cloudy" ||
    info.category === "fog";
  const showRain =
    info.category === "rain" || info.category === "drizzle";
  const showSnow = info.category === "snow";
  const showLightning = info.category === "thunderstorm";

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Base gradient backdrop */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${info.gradient} opacity-20 dark:opacity-30 transition-all duration-1000`}
      />

      {/* Clouds */}
      {showClouds &&
        clouds.map((c, i) => (
          <div
            key={`cloud-${i}`}
            className="animate-float-cloud absolute"
            style={{
              top: c.top,
              transform: `scale(${c.scale})`,
              opacity: c.opacity,
              animationDuration: c.duration,
              animationDelay: c.delay,
            }}
          >
            <CloudShape />
          </div>
        ))}

      {/* Rain */}
      {showRain &&
        drops.map((d, i) => (
          <div
            key={`drop-${i}`}
            className="animate-fall-rain absolute top-0 w-px h-6 bg-sky-400/50"
            style={{
              left: d.left,
              animationDuration: d.duration,
              animationDelay: d.delay,
            }}
          />
        ))}

      {/* Snow */}
      {showSnow &&
        flakes.map((f, i) => (
          <div
            key={`flake-${i}`}
            className="animate-fall-snow absolute top-0 rounded-full bg-white"
            style={{
              left: f.left,
              width: f.size,
              height: f.size,
              animationDuration: f.duration,
              animationDelay: f.delay,
              opacity: 0.8,
            }}
          />
        ))}

      {/* Lightning flash */}
      {showLightning && (
        <div className="animate-lightning absolute inset-0 bg-white" />
      )}
    </div>
  );
}

/** Simple CSS-only cloud shape. */
function CloudShape() {
  return (
    <svg width="120" height="60" viewBox="0 0 120 60" fill="none">
      <ellipse cx="35" cy="40" rx="25" ry="18" fill="currentColor" className="text-white" />
      <ellipse cx="60" cy="32" rx="30" ry="22" fill="currentColor" className="text-white" />
      <ellipse cx="85" cy="42" rx="22" ry="16" fill="currentColor" className="text-white" />
    </svg>
  );
}
