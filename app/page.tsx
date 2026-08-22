"use client";

import { useChat } from "@ai-sdk/react";
import { useState } from "react";

const business = {
  name: "Nimbus Nest",
  initials: "N",
  description: "Customer support",
  supportEmail: "support@nimbusnest.com",
};

const categories = [
  {
    label: "Bundles",
    question: "What's the difference between the Complete and Premium bundles?",
  },
  {
    label: "Shipping",
    question: "How long does shipping take?",
  },
  {
    label: "Returns",
    question: "What is your return and refund policy?",
  },
  {
    label: "Warranty",
    question: "What does the warranty cover?",
  },
];

const popularQuestions = [
  "What's the difference between the Complete and Premium bundles?",
  "Can I cancel my order after it ships?",
  "How long does delivery take?",
  "Do you work with commercial properties?",
];

export default function Chat() {
  const [input, setInput] = useState("");

  const { messages, sendMessage, status, error } = useChat();

  const isLoading = status === "submitted" || status === "streaming";

  const submitMessage = (text: string) => {
    const trimmed = text.trim();

    if (!trimmed || isLoading) return;

    sendMessage({ text: trimmed });
    setInput("");
  };

  return (
    <main className="min-h-screen bg-zinc-50 px-3 py-3 sm:px-6 sm:py-6">
      <div className="mx-auto flex h-[calc(100vh-1.5rem)] max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_8px_40px_rgba(0,0,0,0.06)] sm:h-[calc(100vh-3rem)]">
        {/* Header */}
        <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-950 text-sm font-semibold text-white">
              {business.initials}
            </div>

            <div>
              <h1 className="text-sm font-semibold tracking-tight text-zinc-950">
                {business.name}
              </h1>

              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <p className="text-xs text-zinc-500">
                  {business.description}
                </p>
              </div>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              onClick={() =>
                (window.location.href = `mailto:${business.supportEmail}`)
              }
              className="hidden rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-950 sm:block"
            >
              Contact support
            </button>
          )}
        </header>

        {/* Conversation */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <EmptyState onSelect={submitMessage} />
          ) : (
            <Conversation messages={messages} onSelect={submitMessage} />
          )}

          {error && (
            <div className="mx-auto mb-4 max-w-3xl px-4 sm:px-6">
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                Something went wrong while getting a response. Please try
                again.
              </div>
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="shrink-0 border-t border-zinc-200 bg-white px-4 pb-4 pt-3 sm:px-5">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submitMessage(input);
            }}
            className="mx-auto max-w-3xl"
          >
            <div
              className={`flex items-center gap-2 rounded-xl border bg-white p-1.5 shadow-sm transition ${
                isLoading
                  ? "border-zinc-200 bg-zinc-50"
                  : "border-zinc-300 focus-within:border-zinc-400 focus-within:ring-4 focus-within:ring-zinc-100"
              }`}
            >
              <input
                value={input}
                disabled={isLoading}
                onChange={(event) => setInput(event.currentTarget.value)}
                placeholder={
                  isLoading
                    ? "Thinking..."
                    : "Ask a question about this business..."
                }
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-zinc-950 outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed"
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-30"
              >
                {isLoading ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-500 border-t-white" />
                ) : (
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 12V4M8 4L4.5 7.5M8 4L11.5 7.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            </div>

            <div className="mt-2 flex items-center justify-between px-1">
              <p className="text-[11px] text-zinc-400">
                Answers are based on {business.name}&apos;s provided
                information.
              </p>

              <p className="hidden text-[11px] text-zinc-400 sm:block">
                AI support assistant
              </p>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

function EmptyState({
  onSelect,
}: {
  onSelect: (question: string) => void;
}) {
  return (
    <div className="flex min-h-full flex-col items-center px-5 py-10 sm:justify-center sm:py-12">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-950 text-white shadow-sm">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3L13.8 9.2L20 11L13.8 12.8L12 19L10.2 12.8L4 11L10.2 9.2L12 3Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <h2 className="mt-5 text-2xl font-semibold tracking-tight text-zinc-950">
        How can we help?
      </h2>

      <p className="mt-2 max-w-md text-center text-sm leading-6 text-zinc-500">
        Ask a question about {business.name}. Get answers about products,
        pricing, shipping, returns, and more.
      </p>

      <div className="mt-7 flex max-w-2xl flex-wrap justify-center gap-2">
        {categories.map((category) => (
          <button
            key={category.label}
            onClick={() => onSelect(category.question)}
            className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
          >
            {category.label}
          </button>
        ))}
      </div>

      <div className="mt-9 w-full max-w-2xl">
        <p className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Popular questions
        </p>

        <div className="grid gap-2 sm:grid-cols-2">
          {popularQuestions.map((question) => (
            <button
              key={question}
              onClick={() => onSelect(question)}
              className="group flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-3.5 text-left text-sm text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50"
            >
              <span>{question}</span>

              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                className="ml-3 shrink-0 text-zinc-300 transition group-hover:text-zinc-500"
                aria-hidden="true"
              >
                <path
                  d="M6 3L11 8L6 13"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center gap-2 text-[11px] text-zinc-400">
        <svg
          width="13"
          height="13"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M8 2.5L13 4.5V7.8C13 10.8 10.9 13 8 14C5.1 13 3 10.8 3 7.8V4.5L8 2.5Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
        </svg>

        Answers come from {business.name}&apos;s provided information
      </div>
    </div>
  );
}

function Conversation({
  messages,
  onSelect,
}: {
  messages: any[];
  onSelect: (question: string) => void;
}) {
  return (
    <div className="mx-auto max-w-3xl space-y-7 px-4 py-6 sm:px-6">
      {messages.map((message) => {
        const isUser = message.role === "user";

        return (
          <div
            key={message.id}
            className={`flex ${isUser ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`flex max-w-[90%] gap-3 sm:max-w-[80%] ${
                isUser ? "flex-row-reverse" : ""
              }`}
            >
              {!isUser && (
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-[10px] font-semibold text-white">
                  {business.initials}
                </div>
              )}

              <div>
                {!isUser && (
                  <div className="mb-1.5 flex items-center gap-2">
                    <span className="text-xs font-semibold text-zinc-900">
                      {business.name}
                    </span>

                    <span className="text-[11px] text-zinc-400">Support</span>
                  </div>
                )}

                <div
                  className={`rounded-2xl px-4 py-3 text-sm leading-6 whitespace-pre-wrap ${
                    isUser
                      ? "rounded-br-md bg-zinc-950 text-white"
                      : "rounded-bl-md bg-zinc-100 text-zinc-800"
                  }`}
                >
                  {message.parts?.map((part: any, index: number) => {
                    if (part.type !== "text") return null;

                    return (
                      <span key={`${message.id}-${index}`}>{part.text}</span>
                    );
                  })}
                </div>

                {!isUser && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() =>
                        onSelect("I need to speak with someone from support.")
                      }
                      className="text-[11px] text-zinc-400 transition hover:text-zinc-700"
                    >
                      Talk to support
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}