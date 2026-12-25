"use client";

import { useEffect, useRef, useState } from "react";
import {
  MAX_CHAT_MESSAGES,
  MAX_QUESTION_LENGTH,
  type ChatMessage,
} from "../chat";
import Arrow from "./arrow";
import styles from "./portfolio-chat.module.css";

const suggestions = [
  "What does David build?",
  "What’s his background?",
  "How can I contact him?",
];

function ChatIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 11.5a8 8 0 0 1-8.5 8A9 9 0 0 1 8 18.8L3.5 20l1.2-4.4A8 8 0 1 1 20 11.5Z" />
      <path d="M8 11.5h.01m4 0h.01m4 0h.01" strokeWidth="2.7" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 19V5m-6 6 6-6 6 6" />
    </svg>
  );
}

export default function PortfolioChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (transcriptRef.current && messages.length > 0) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [isOpen, messages, isPending, error]);

  async function sendQuestion(suggestion?: string) {
    const content = suggestion ?? question.trim();
    if (!content || isPending) {
      return;
    }

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content },
    ];
    setMessages(nextMessages);
    if (!suggestion) {
      setQuestion("");
    }
    setError("");
    setIsPending(true);
    inputRef.current?.focus();

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.slice(-MAX_CHAT_MESSAGES),
        }),
      });
      const result = await response.json();

      if (
        !response.ok ||
        typeof result.reply !== "string" ||
        !result.reply.trim()
      ) {
        throw new Error(
          result.error || "Chat is temporarily unavailable. Please try again.",
        );
      }

      setMessages([
        ...nextMessages,
        { role: "assistant", content: result.reply },
      ]);
    } catch (cause) {
      setMessages(messages);
      setQuestion(question || content);
      setError(
        cause instanceof Error
          ? cause.message
          : "Chat could not connect. Please try again.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className={styles.widget}>
      <section
        className={styles.panel}
        id="portfolio-chat"
        popover="auto"
        onToggle={(event) => setIsOpen(event.newState === "open")}
        role="dialog"
        aria-labelledby="portfolio-chat-title"
      >
        <header className={styles.header}>
          <h2 id="portfolio-chat-title" className="greeting">
            Portfolio chat
          </h2>
          <button
            type="button"
            className={styles.close}
            popoverTarget="portfolio-chat"
            popoverTargetAction="hide"
            aria-label="Close chat"
          >
            <CloseIcon />
          </button>
        </header>

        <div
          className={styles.transcript}
          ref={transcriptRef}
          role="log"
          aria-label="Chat messages"
          aria-live="polite"
        >
          {messages.length === 0 && (
            <div className={styles.welcome}>
              <h3>
                Ask about David<span>.</span>
              </h3>
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => sendQuestion(suggestion)}
                >
                  {suggestion}
                  <Arrow />
                </button>
              ))}
            </div>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`${styles.message} ${message.role === "user" ? styles.userMessage : styles.assistantMessage}`}
            >
              <span className={styles.messageLabel}>
                {message.role === "user" ? "You" : "AI assistant"}
              </span>
              <p>{message.content}</p>
            </div>
          ))}
          {isPending && (
            <p className={styles.pending}>
              Thinking<span aria-hidden="true">…</span>
            </p>
          )}
        </div>

        <div className={styles.composer}>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault();
              sendQuestion();
            }}
          >
            <input
              ref={inputRef}
              type="text"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              maxLength={MAX_QUESTION_LENGTH}
              readOnly={isPending}
              placeholder="Ask a question…"
              aria-label="Ask a question about David"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={!question.trim() || isPending}
              aria-label="Send question"
            >
              <SendIcon />
            </button>
          </form>
        </div>
      </section>
      <button
        type="button"
        className={styles.launcher}
        popoverTarget="portfolio-chat"
        aria-controls="portfolio-chat"
        aria-haspopup="dialog"
        aria-label={isOpen ? "Close chat" : "Ask AI"}
      >
        {isOpen ? <CloseIcon /> : <ChatIcon />}
      </button>
    </div>
  );
}
