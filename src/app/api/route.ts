import { NextResponse } from "next/server";

/** Health-check endpoint — confirms the API surface is alive. */
export async function GET() {
  return NextResponse.json({
    name: "AI Weather Agent",
    status: "ok",
    endpoints: ["/api/geocode", "/api/weather", "/api/air-quality", "/api/chat"],
  });
}
