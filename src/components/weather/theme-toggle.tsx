"use client";

/**
 * ThemeToggle — light/dark/system cycle button.
 *
 * Wraps next-themes so the rest of the app doesn't need to know
 * about the underlying provider. Renders a stable placeholder
 * until mounted to avoid hydration mismatch.
 */
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun, Monitor } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  // Track whether the component has mounted on the client. This is
  // the canonical next-themes pattern for avoiding hydration
  // mismatch — we render a placeholder until we know the real
  // theme on the client.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  // Avoid hydration mismatch — render a same-sized placeholder.
  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle theme"
        className="glass flex h-9 w-9 items-center justify-center rounded-full"
      >
        <Sun className="h-4 w-4" />
      </button>
    );
  }

  const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
  const label = `Theme: ${theme} (click for ${next})`;

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setTheme(next)}
      className="glass flex h-9 w-9 items-center justify-center rounded-full transition-all hover:scale-105 active:scale-95"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}
