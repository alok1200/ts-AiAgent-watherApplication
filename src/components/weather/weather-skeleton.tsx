"use client";

/**
 * WeatherSkeleton — shimmer placeholders shown while the initial
 * weather fetch is in flight. Mirrors the real layout so the page
 * doesn't visually jump when data arrives.
 */
export function WeatherSkeleton() {
  return (
    <div className="space-y-6">
      {/* Hero skeleton */}
      <div className="relative h-64 overflow-hidden rounded-3xl bg-muted">
        <div className="shimmer absolute inset-0" />
      </div>

      {/* Stats skeleton */}
      <div>
        <div className="mb-3 h-4 w-32 rounded bg-muted" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="relative h-24 overflow-hidden rounded-2xl bg-muted"
            >
              <div className="shimmer absolute inset-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Hourly skeleton */}
      <div>
        <div className="mb-3 h-4 w-32 rounded bg-muted" />
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="relative h-28 w-16 shrink-0 overflow-hidden rounded-2xl bg-muted"
            >
              <div className="shimmer absolute inset-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Daily skeleton */}
      <div>
        <div className="mb-3 h-4 w-32 rounded bg-muted" />
        <div className="glass overflow-hidden rounded-2xl">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="relative flex items-center gap-3 border-b border-border/60 px-4 py-3 last:border-0"
            >
              <div className="h-4 w-12 rounded bg-muted" />
              <div className="h-6 w-6 rounded-full bg-muted" />
              <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted">
                <div className="shimmer absolute inset-0" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
