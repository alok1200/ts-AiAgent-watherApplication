/**
 * POST /api/chat
 *
 * Generates the AI assistant's reply, grounded in the current
 * weather context supplied by the client.
 *
 * The weather context is transformed into a strict system prompt
 * (see src/lib/weather/prompt.ts) that tells the model to:
 *   - Use ONLY the provided weather data.
 *   - Never invent cities or weather values.
 *   - Give practical, conversational advice.
 *
 * Conversation history is forwarded so the assistant can remember
 * previous turns ("should I carry an umbrella?" → "yes, since rain
 * is expected later today").
 */
import { NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import type { ChatRequest, ChatResponse } from "@/types/weather";
import { buildSystemPrompt } from "@/lib/weather/prompt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: ChatRequest;
  try {
    body = (await request.json()) as ChatRequest;
  } catch {
    return NextResponse.json<ChatResponse>(
      { reply: "", error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  const { message, history = [], weatherContext } = body;

  if (!message || typeof message !== "string") {
    return NextResponse.json<ChatResponse>(
      { reply: "", error: "Missing 'message' field." },
      { status: 400 }
    );
  }

  if (!weatherContext) {
    return NextResponse.json<ChatResponse>(
      { reply: "", error: "Missing 'weatherContext' field." },
      { status: 400 }
    );
  }

  const systemPrompt = buildSystemPrompt(weatherContext);

  // Convert our internal ChatMessage[] into the SDK's expected shape.
  // The SDK accepts an array of { role, content } objects where role
  // is "user" | "assistant" | "system". We prepend the system prompt.
  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...history.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    })),
    { role: "user" as const, content: message },
  ];

  try {
    const zai = await ZAI.create();

    const completion = await zai.chat.completions.create({
      messages,
      // Use a fast, capable model for snappy chat responses.
      model: "glm-4-flash",
      temperature: 0.4,
      max_tokens: 400,
      stream: false,
    });

    const reply =
      completion.choices?.[0]?.message?.content?.trim() ||
      "I'm sorry, I couldn't generate a response. Please try again.";

    return NextResponse.json<ChatResponse>({ reply });
  } catch (err) {
    console.error("[/api/chat] AI completion failed:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json<ChatResponse>(
      {
        reply:
          "I'm having trouble reaching the AI service right now. Please try again in a moment.",
        error: message,
      },
      { status: 500 }
    );
  }
}
