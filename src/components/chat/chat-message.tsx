"use client";

/**
 * ChatMessage — a single chat bubble.
 *
 * User messages are right-aligned with a primary-tinted bubble.
 * Assistant messages are left-aligned with a glass bubble and an
 * AI avatar. Empty assistant content (the "typing" placeholder)
 * renders three pulsing dots.
 *
 * Markdown is supported for the assistant reply so the model can
 * use **bold**, lists, and `inline code` where it helps.
 */
import { motion } from "framer-motion";
import { Bot } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { ChatMessage as ChatMessageType } from "@/types/weather";

interface Props {
  message: ChatMessageType;
}

export function ChatMessage({ message }: Props) {
  const isUser = message.role === "user";
  // Only format a time for real messages (timestamp > 0). The
  // greeting message uses timestamp: 0 so the server and client
  // produce identical HTML during hydration — no time is shown.
  const time =
    message.timestamp > 0
      ? new Date(message.timestamp).toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex w-full gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar (assistant only) */}
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-indigo-500 text-white shadow-sm">
          <Bot className="h-4 w-4" />
        </div>
      )}

      {/* Bubble */}
      <div
        className={`flex max-w-[85%] flex-col gap-1 ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "bg-primary text-primary-foreground rounded-tr-sm"
              : "glass rounded-tl-sm"
          }`}
        >
          {message.content ? (
            isUser ? (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none break-words [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                <ReactMarkdown
                  components={{
                    p: ({ children }) => <p className="my-1">{children}</p>,
                    ul: ({ children }) => <ul className="my-1 list-disc pl-4">{children}</ul>,
                    ol: ({ children }) => <ol className="my-1 list-decimal pl-4">{children}</ol>,
                    li: ({ children }) => <li className="my-0.5">{children}</li>,
                    strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                    code: ({ children }) => (
                      <code className="rounded bg-muted px-1 py-0.5 text-xs">{children}</code>
                    ),
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )
          ) : (
            <div className="flex items-center gap-1 py-1 text-muted-foreground">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </div>
          )}
        </div>

        {time && (
          <span className="px-1 text-[10px] text-muted-foreground">{time}</span>
        )}
      </div>
    </motion.div>
  );
}
