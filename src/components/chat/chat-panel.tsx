"use client";

/**
 * ChatPanel — the AI assistant sidebar.
 *
 * Combines a header, a scrollable message list (with auto-scroll
 * to the latest message), and the ChatInput composer.
 *
 * The panel accepts a `weather` WeatherContext (or null) and a
 * `send` function from the parent — it doesn't own any state
 * besides the auto-scroll ref.
 */
import { useEffect, useRef } from "react";
import { Bot, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import type { ChatMessage as ChatMessageType, WeatherContext } from "@/types/weather";
import { ChatMessage } from "./chat-message";
import { ChatInput } from "./chat-input";

interface Props {
  messages: ChatMessageType[];
  sending: boolean;
  weather: WeatherContext | null;
  onSend: (text: string) => void;
  onReset: () => void;
  error?: string | null;
}

export function ChatPanel({
  messages,
  sending,
  weather,
  onSend,
  onReset,
  error,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the latest message whenever the list changes.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // Use requestAnimationFrame so the new message has been laid out.
    requestAnimationFrame(() => {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    });
  }, [messages]);

  return (
    <div className="glass flex h-[640px] flex-col rounded-3xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-sm">
            <Bot className="h-4 w-4" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-background" />
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight">Sky</div>
            <div className="text-[11px] text-muted-foreground leading-tight">
              AI Weather Assistant
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          title="Reset conversation"
        >
          <RotateCcw className="h-3 w-3" />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="pretty-scroll flex-1 space-y-4 overflow-y-auto p-4"
      >
        {messages.map((m) => (
          <ChatMessage key={m.id} message={m} />
        ))}

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {error}
          </motion.div>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-border/60 p-3">
        <ChatInput
          onSend={onSend}
          disabled={!weather || sending}
          sending={sending}
        />
      </div>
    </div>
  );
}
