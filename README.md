# Sky · AI Weather Agent

A beautiful, modern weather dashboard with an AI assistant that answers your questions using **live weather data** — no hallucinated cities, no invented numbers.

Built with **Next.js 16 · TypeScript · Tailwind CSS 4 · shadcn/ui · Framer Motion · Recharts · Open-Meteo · GLM (Z.ai)**.

---

## Features

### 🌤 Weather Dashboard
- **Hero card** with current temperature, condition, feels-like, sunrise/sunset, and quick stats (humidity, wind, rain chance, UV).
- **Weather stats grid** — 10 cards covering humidity, wind, gusts, UV, rain, pressure, cloud cover, AQI, sunrise, sunset.
- **Hourly forecast** — next 24 hours with weather emojis, temps, and rain probability.
- **7-day forecast** — min/max temps with colored temperature bars.
- **Interactive charts** — Temperature, Rain, Wind, and Humidity tabs (Recharts).
- **Animated background** — floating clouds, falling rain, snow, lightning that match the current conditions.

### 🤖 AI Assistant (Sky)
- **Grounded answers** — the assistant is given the exact weather data on your screen and instructed to use ONLY that data. No more random answers about London when you're looking at Mumbai.
- **Conversation memory** — the last ~8 turns are sent with each request so follow-up questions work ("Will it rain?" → "Should I carry an umbrella?" → "Yes, since rain is expected...").
- **Quick action buttons** — Umbrella, Clothing, Temperature, Travel, Outdoor, Rain, UV Index, Wind.
- **Voice input** — Web Speech API integration (gracefully hidden if unsupported).
- **Typing indicator** — three pulsing dots while waiting for the reply.
- **Markdown support** — bold, lists, inline code in assistant replies.
- **Auto-scroll** to the latest message.

### 🎨 UI / UX
- **Glassmorphism** cards with backdrop blur and subtle borders.
- **Gradient hero** that shifts color with the weather (sunny = warm orange, rainy = slate-blue, night = indigo).
- **Dark / Light / System** theme toggle (next-themes).
- **Skeleton loaders** with shimmer animation during the initial fetch.
- **Fully responsive** — mobile, tablet, laptop, desktop.
- **Sticky header** with search + GPS button.
- **Sticky chat panel** on desktop.

### 🔍 Search
- **City autocomplete** — debounced search via Open-Meteo geocoding.
- **GPS button** — reverse-geolocate the user's current position.
- Defaults to **Mumbai** so the dashboard is never empty.

---

## Architecture

```
src/
├── app/
│   ├── api/
│   │   ├── geocode/route.ts        # City search (Open-Meteo geocoding)
│   │   ├── weather/route.ts        # Forecast (Open-Meteo)
│   │   ├── air-quality/route.ts    # AQI (Open-Meteo air-quality)
│   │   └── chat/route.ts           # AI chat (z-ai-web-dev-sdk / GLM)
│   ├── globals.css                 # Theme tokens, glass utilities, animations
│   ├── layout.tsx                  # ThemeProvider, fonts, metadata
│   └── page.tsx                    # The dashboard
├── components/
│   ├── weather/
│   │   ├── weather-background.tsx  # Animated clouds/rain/snow/lightning
│   │   ├── search-bar.tsx          # Autocomplete + GPS
│   │   ├── theme-toggle.tsx        # Light/Dark/System
│   │   ├── current-weather.tsx     # Hero card
│   │   ├── weather-stats.tsx       # 10-card stats grid
│   │   ├── hourly-forecast.tsx     # Next-24h scrollable row
│   │   ├── daily-forecast.tsx      # 7-day list with temp bars
│   │   ├── weather-charts.tsx      # Recharts tabs
│   │   └── weather-skeleton.tsx    # Loading placeholders
│   └── chat/
│       ├── chat-panel.tsx          # Container with header + scroll
│       ├── chat-message.tsx        # Bubble + avatar + markdown
│       └── chat-input.tsx          # Textarea + quick actions + voice
├── hooks/
│   ├── use-geocode.ts              # Debounced city search
│   ├── use-weather.ts              # Fetches weather + air-quality in parallel
│   ├── use-chat.ts                 # Manages conversation state
│   └── use-geolocation.ts          # GPS button wrapper
├── lib/
│   └── weather/
│       ├── codes.ts                # WMO weather code → label/emoji/gradient
│       ├── format.ts               # Pure formatting helpers
│       ├── prompt.ts               # Builds the grounded system prompt
│       └── fetch-retry.ts          # Exponential-backoff fetch wrapper
└── types/
    └── weather.ts                  # Shared TypeScript types
```

### Why a server proxy for the APIs?
The dashboard calls our own `/api/*` routes instead of Open-Meteo directly. This gives us:
- **Centralized retry logic** — transient "fetch failed" errors are retried automatically.
- **Centralized error handling** — consistent error envelopes.
- **Post-filtering** — the geocode route drops non-city feature codes (e.g. admin regions).
- **Future extensibility** — easy to swap providers or add caching without touching the frontend.

### Why a grounded system prompt?
The AI prompt (see `src/lib/weather/prompt.ts`) tells the model:
1. The user's selected city.
2. The current weather (temp, humidity, wind, etc.).
3. The next 24-hour rain timeline.
4. The 7-day forecast.
5. Strict rules: "Never guess weather values. If the data is missing, say so. The user's selected city is X — if they ask about a different city without providing its data, say you can only answer for X right now."

This is what prevents the "should I carry an umbrella?" → "The weather in Greater London..." hallucination the user originally reported.

---

## Data Sources

All weather data comes from **[Open-Meteo](https://open-meteo.com/)** — free, no API key required:
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`
- Air Quality: `https://air-quality-api.open-meteo.com/v1/air-quality`

AI chat is powered by **[Z.ai GLM](https://z.ai)** via the `z-ai-web-dev-sdk` (model: `glm-4-flash`).

---

## Getting Started

```bash
# Install dependencies
bun install

# Start the dev server
bun run dev

# Lint
bun run lint
```

Open `http://localhost:3000` in your browser.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 |
| UI Components | shadcn/ui (New York) |
| Icons | Lucide React |
| Animations | Framer Motion |
| Charts | Recharts |
| Theme | next-themes |
| State | React hooks (custom `useWeather`, `useChat`, `useGeocode`) |
| Weather API | Open-Meteo (free, no key) |
| AI | Z.ai GLM-4-Flash via `z-ai-web-dev-sdk` |
| Markdown | react-markdown |

---

## License

MIT — free to use for your portfolio, MCA project, or interviews.
