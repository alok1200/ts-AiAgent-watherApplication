"use client";

/**
 * ChatInput — the message composer.
 *
 * Features:
 *   - Auto-resizing textarea (Enter to send, Shift+Enter for newline)
 *   - Quick-action chips for common questions (umbrella, clothing, etc.)
 *   - Send button with loading state
 *   - Voice input via the Web Speech API (gracefully hidden if
 *     unsupported)
 */
import { useEffect, useRef, useState } from "react";
import { Send, Mic, Square } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
  sending?: boolean;
  /** Whether voice input is supported in this browser. */
  voiceSupported?: boolean;
}

const QUICK_ACTIONS = [
  { label: "☂️ Umbrella?", text: "Should I carry an umbrella today?" },
  { label: "👕 Clothing", text: "What should I wear today?" },
  { label: "🌡 Temperature", text: "What's the temperature like right now?" },
  { label: "🚗 Travel", text: "Is it safe to travel today?" },
  { label: "🏃 Outdoor", text: "Is it a good time for outdoor activities?" },
  { label: "🌧 Rain", text: "Will it rain today? If so, when?" },
  { label: "🌞 UV Index", text: "How high is the UV index today?" },
  { label: "💨 Wind", text: "How windy is it today?" },
];

// Minimal type for the Web Speech API so TS doesn't complain.
interface SpeechRecognitionResultLike {
  0: { transcript: string };
  isFinal: boolean;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: { length: number; [i: number]: SpeechRecognitionResultLike };
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function ChatInput({ onSend, disabled, sending, voiceSupported = true }: Props) {
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceReady, setVoiceReady] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Auto-grow the textarea up to a max height.
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "0px";
    ta.style.height = `${Math.min(ta.scrollHeight, 120)}px`;
  }, [text]);

  // Set up speech recognition once. We track readiness in state so
  // the render can decide whether to show the mic button without
  // touching the ref during render.
  useEffect(() => {
    if (!voiceSupported) return;
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let transcript = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        transcript += e.results[i][0].transcript;
      }
      setText(transcript);
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    // Defer the readiness flag to a microtask so we don't call
    // setState synchronously inside the effect body (which would
    // trigger a cascading re-render).
    Promise.resolve().then(() => setVoiceReady(true));
  }, [voiceSupported]);

  function submit(value?: string) {
    const v = (value ?? text).trim();
    if (!v || disabled) return;
    onSend(v);
    setText("");
    if (taRef.current) taRef.current.style.height = "auto";
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  function toggleVoice() {
    const rec = recognitionRef.current;
    if (!rec) return;
    if (listening) {
      rec.stop();
      setListening(false);
    } else {
      setText("");
      rec.start();
      setListening(true);
    }
  }

  return (
    <div className="space-y-2.5">
      {/* Quick actions */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {QUICK_ACTIONS.map((qa) => (
          <button
            key={qa.label}
            type="button"
            disabled={disabled}
            onClick={() => submit(qa.text)}
            className="shrink-0 rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs font-medium text-foreground/80 transition-colors hover:border-primary/40 hover:bg-accent disabled:opacity-50"
          >
            {qa.label}
          </button>
        ))}
      </div>

      {/* Composer */}
      <div className="glass flex items-end gap-2 rounded-2xl p-2">
        {voiceReady && (
          <button
            type="button"
            onClick={toggleVoice}
            disabled={disabled}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-50 ${
              listening
                ? "bg-red-500 text-white"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
            aria-label={listening ? "Stop voice input" : "Start voice input"}
            title={listening ? "Stop" : "Speak"}
          >
            {listening ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
        )}

        <textarea
          ref={taRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder={
            disabled
              ? "Pick a city first..."
              : listening
              ? "Listening..."
              : "Ask Sky about the weather..."
          }
          disabled={disabled}
          className="max-h-30 flex-1 resize-none bg-transparent px-1 py-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />

        <button
          type="button"
          onClick={() => submit()}
          disabled={disabled || sending || !text.trim()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-all hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
          aria-label="Send message"
        >
          <AnimatePresence mode="wait" initial={false}>
            {sending ? (
              <motion.span
                key="loading"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"
              />
            ) : (
              <motion.span
                key="send"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
              >
                <Send className="h-4 w-4" />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      <p className="px-1 text-[10px] text-muted-foreground">
        Sky answers using the live weather data on your screen. Press Enter to send · Shift+Enter for a new line.
      </p>
    </div>
  );
}
