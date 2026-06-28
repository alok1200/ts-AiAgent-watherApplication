"use client";

/**
 * useChat — manages the AI chat conversation.
 *
 * Responsibilities:
 *   - Hold the message list (initial greeting from the assistant).
 *   - Send a new user message + recent history to /api/chat.
 *   - Stream the assistant reply into the UI (we render a "typing"
 *     placeholder while waiting, then swap in the real reply).
 *   - Expose loading + error state for the input bar.
 *
 * The hook is intentionally UI-agnostic — it returns state and a
 * `send` function, and lets the caller render however it likes.
 */
import { useCallback, useRef, useState } from "react";
import type {
  ChatMessage,
  ChatResponse,
  WeatherContext,
} from "@/types/weather";
import { makeId } from "@/lib/weather/format";

const GREETING: ChatMessage = {
  id: "greeting",
  role: "assistant",
  content:
    "Hi! I'm Sky, your AI weather assistant. Ask me if you should carry an umbrella, what to wear, or whether it's a good day for outdoor activities — I'll answer using the live weather data on your screen.",
  // timestamp: 0 — the greeting is a static welcome message. We use
  // 0 (rather than Date.now()) so the server-rendered HTML and the
  // client hydration produce identical output. The ChatMessage
  // component hides the time bubble when timestamp is 0.
  timestamp: 0,
};

interface UseChatResult {
  messages: ChatMessage[];
  sending: boolean;
  error: string | null;
  send: (text: string, weather: WeatherContext | null) => Promise<void>;
  reset: () => void;
}

export function useChat(): UseChatResult {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Keep a ref to the latest messages so `send` always has fresh
  // history without needing to be recreated on every state change.
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const send = useCallback(
    async (text: string, weather: WeatherContext | null) => {
      const trimmed = text.trim();
      if (!trimmed || sending) return;

      if (!weather) {
        setError("Please pick a city first so I can answer with real data.");
        return;
      }

      const userMsg: ChatMessage = {
        id: makeId(),
        role: "user",
        content: trimmed,
        timestamp: Date.now(),
      };

      // Optimistically show the user message and a typing placeholder.
      const typingId = makeId();
      const typingMsg: ChatMessage = {
        id: typingId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg, typingMsg]);
      setSending(true);
      setError(null);

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            // Send the last ~8 turns so the model has context but
            // we don't blow up the token budget.
            history: messagesRef.current
              .filter((m) => m.id !== "greeting" && m.id !== typingId)
              .slice(-8),
            weatherContext: weather,
          }),
        });

        if (!res.ok) {
          throw new Error(`Chat API returned ${res.status}`);
        }

        const data = (await res.json()) as ChatResponse;
        if (data.error) {
          throw new Error(data.error);
        }

        const reply: ChatMessage = {
          id: typingId,
          role: "assistant",
          content: data.reply,
          timestamp: Date.now(),
        };

        setMessages((prev) =>
          prev.map((m) => (m.id === typingId ? reply : m))
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        setError(`Couldn't get a reply: ${message}`);
        // Replace the typing placeholder with an error message.
        setMessages((prev) =>
          prev.map((m) =>
            m.id === typingId
              ? {
                  ...m,
                  content:
                    "I'm having trouble right now. Please try again in a moment.",
                }
              : m
          )
        );
      } finally {
        setSending(false);
      }
    },
    [sending]
  );

  const reset = useCallback(() => {
    setMessages([GREETING]);
    setError(null);
    setSending(false);
  }, []);

  return { messages, sending, error, send, reset };
}
