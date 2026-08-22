"use client";

import { useChat } from "@ai-sdk/react";
import { useEffect, useRef, useState } from "react";

const business = {
  name: "Nimbus Nest",
  initials: "N",
  description: "Customer Support",
  supportEmail: "support@nimbusnest.com",
};

const topics = [
  {
    label: "Products & Bundles",
    description: "Compare bundles and find the right setup",
    question:
      "What are the differences between the Starter, Complete, and Premium bundles?",
  },
  {
    label: "Shipping",
    description: "Delivery times and tracking",
    question: "How long does shipping take?",
  },
  {
    label: "Returns",
    description: "Refunds and return eligibility",
    question: "What is your return and refund policy?",
  },
  {
    label: "Warranty",
    description: "Coverage and defective products",
    question: "What does the one-year warranty cover?",
  },
];

const popularQuestions = [
  "What's the difference between the Complete and Premium bundles?",
  "Can I cancel my order after it ships?",
  "How long does standard shipping take?",
  "What should I include when contacting support?",
];

export default function Chat() {
  const [input, setInput] = useState("");
  const conversationRef = useRef<HTMLDivElement>(null);
  const previousMessageCount = useRef(0);

  const { messages, sendMessage, status, error } = useChat();

  const isLoading = status === "submitted" || status === "streaming";

  const submitMessage = (text: string) => {
    const trimmed = text.trim();

    if (!trimmed || isLoading) return;

    sendMessage({ text: trimmed });
    setInput("");
  };

  /*
   * Keep the scroll position at the bottom of the conversation.
   *
   * - Smooth scrolling when a new message is added.
   * - Instant scrolling while the AI is streaming so the conversation
   *   doesn't constantly animate/jitter with every token.
   */
  useEffect(() => {
    const container = conversationRef.current;

    if (!container) return;

    const isNewMessage = messages.length > previousMessageCount.current;

    previousMessageCount.current = messages.length;

    requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: isNewMessage ? "smooth" : "auto",
      });
    });
  }, [messages, isLoading]);

  return (
    <>
      <main className="h-[100dvh] w-full overflow-hidden bg-[#f7f7f8] text-zinc-950">
        <div className="mx-auto h-full w-full max-w-5xl px-0 sm:h-full sm:px-4 sm:py-4">
          <div className="flex h-full min-h-0 flex-col overflow-hidden bg-white sm:rounded-2xl sm:border sm:border-zinc-200 sm:shadow-[0_20px_60px_rgba(0,0,0,0.07)]">
            {/* Header */}
            <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 bg-white px-4 py-3.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-sm font-semibold text-white shadow-sm">
                  {business.initials}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="truncate text-sm font-semibold tracking-tight text-zinc-950">
                      {business.name}
                    </h1>

                    <span className="hidden rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-500 sm:inline-flex">
                      AI Support
                    </span>
                  </div>

                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </span>

                    <p className="text-xs text-zinc-500">
                      {business.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-1.5 text-[11px] text-zinc-400 sm:flex">
                  <ShieldIcon />
                  Knowledge-based answers
                </div>

                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      (window.location.href = `mailto:${business.supportEmail}`)
                    }
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
                  >
                    Contact support
                  </button>
                )}
              </div>
            </header>

            {/* Conversation
                This is now the ONLY scrollable area.
                The header and composer stay locked in place.
            */}
            <div
              ref={conversationRef}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-smooth"
            >
              {messages.length === 0 ? (
                <EmptyState onSelect={submitMessage} />
              ) : (
                <Conversation
                  messages={messages}
                  onSelect={submitMessage}
                  isLoading={isLoading}
                />
              )}

              {error && (
                <div className="mx-auto mb-5 max-w-3xl px-4 sm:px-6">
                  <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <div className="mt-0.5 shrink-0">
                      <AlertIcon />
                    </div>

                    <div>
                      <p className="font-medium">Something went wrong</p>

                      <p className="mt-0.5 text-xs leading-5 text-red-600">
                        The assistant couldn't complete that request. Please
                        try again.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Composer
                Also shrink-0, so it never gets pushed off screen.
            */}
            <div className="shrink-0 border-t border-zinc-200 bg-white px-3 pb-3 pt-3 sm:px-5 sm:pb-4">
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  submitMessage(input);
                }}
                className="mx-auto max-w-3xl"
              >
                <div
                  className={`flex items-center gap-2 rounded-2xl border bg-white p-1.5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition ${
                    isLoading
                      ? "border-zinc-200 bg-zinc-50"
                      : "border-zinc-300 focus-within:border-zinc-400 focus-within:ring-4 focus-within:ring-zinc-100"
                  }`}
                >
                  <input
                    value={input}
                    disabled={isLoading}
                    onChange={(event) =>
                      setInput(event.currentTarget.value)
                    }
                    placeholder={
                      isLoading
                        ? "Nimbus Nest Support is thinking..."
                        : "Ask about products, shipping, returns..."
                    }
                    className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-zinc-950 outline-none placeholder:text-zinc-400 disabled:cursor-not-allowed"
                    aria-label="Ask Nimbus Nest Support"
                  />

                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    aria-label="Send message"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-25"
                  >
                    {isLoading ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-500 border-t-white" />
                    ) : (
                      <ArrowUpIcon />
                    )}
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between px-1">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                    <ShieldIcon />

                    <span>
                      Answers are based on {business.name}'s provided
                      information.
                    </span>
                  </div>

                  <span className="hidden text-[11px] text-zinc-400 sm:block">
                    AI-powered support
                  </span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>

      {/* Custom internal scrollbar */}
      <style jsx global>{`
        .overflow-y-auto {
          scrollbar-width: thin;
          scrollbar-color: #d4d4d8 transparent;
        }

        .overflow-y-auto::-webkit-scrollbar {
          width: 7px;
        }

        .overflow-y-auto::-webkit-scrollbar-track {
          background: transparent;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #d4d4d8;
          border-radius: 999px;
          border: 2px solid transparent;
          background-clip: padding-box;
        }

        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #a1a1aa;
          border: 2px solid transparent;
          background-clip: padding-box;
        }
      `}</style>
    </>
  );
}

function EmptyState({
  onSelect,
}: {
  onSelect: (question: string) => void;
}) {
  return (
    <div className="flex min-h-full flex-col px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center">
        {/* Hero */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-950 text-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
            <SparkleIcon />
          </div>

          <p className="mt-6 text-xs font-medium uppercase tracking-[0.16em] text-zinc-400">
            Nimbus Nest Support
          </p>

          <h2 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-zinc-950 sm:text-4xl">
            How can we help?
          </h2>

          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-zinc-500">
            Ask a question about Nimbus Nest products, shipping, returns,
            warranty coverage, or your order.
          </p>
        </div>

        {/* Topics */}
        <div className="mt-9 grid gap-2 sm:grid-cols-2">
          {topics.map((topic) => (
            <button
              key={topic.label}
              type="button"
              onClick={() => onSelect(topic.question)}
              className="group flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]"
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600 transition group-hover:bg-zinc-950 group-hover:text-white">
                <TopicIcon type={topic.label} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-zinc-900">
                  {topic.label}
                </p>

                <p className="mt-0.5 text-xs leading-5 text-zinc-500">
                  {topic.description}
                </p>
              </div>

              <div className="mt-1 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-zinc-500">
                <ArrowRightIcon />
              </div>
            </button>
          ))}
        </div>

        {/* Popular questions */}
        <div className="mt-9">
          <div className="mb-3 flex items-center gap-2">
            <span className="h-px flex-1 bg-zinc-100" />

            <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-400">
              Popular questions
            </p>

            <span className="h-px flex-1 bg-zinc-100" />
          </div>

          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
            {popularQuestions.map((question, index) => (
              <button
                key={question}
                type="button"
                onClick={() => onSelect(question)}
                className={`group flex w-full items-center justify-between gap-4 px-4 py-3 text-left text-sm text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-950 ${
                  index !== popularQuestions.length - 1
                    ? "border-b border-zinc-100"
                    : ""
                }`}
              >
                <span>{question}</span>

                <span className="shrink-0 text-zinc-300 transition group-hover:translate-x-0.5 group-hover:text-zinc-500">
                  <ArrowRightIcon />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Trust indicator */}
        <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-zinc-400">
          <ShieldIcon />

          <span>
            Responses are grounded in Nimbus Nest&apos;s support information
          </span>
        </div>
      </div>
    </div>
  );
}

function Conversation({
  messages,
  onSelect,
  isLoading,
}: {
  messages: any[];
  onSelect: (question: string) => void;
  isLoading: boolean;
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="space-y-7">
        {messages.map((message, messageIndex) => {
          const isUser = message.role === "user";

          const textParts =
            message.parts?.filter((part: any) => part.type === "text") ?? [];

          return (
            <div
              key={message.id}
              className={`flex ${
                isUser ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`flex max-w-[94%] gap-3 sm:max-w-[82%] ${
                  isUser ? "flex-row-reverse" : ""
                }`}
              >
                {!isUser && (
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-[10px] font-semibold text-white shadow-sm">
                    N
                  </div>
                )}

                <div className="min-w-0">
                  {!isUser && (
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="text-xs font-semibold text-zinc-900">
                        {business.name}
                      </span>

                      <span className="text-[10px] text-zinc-400">
                        Support
                      </span>
                    </div>
                  )}

                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
                      isUser
                        ? "rounded-br-md bg-zinc-950 text-white"
                        : "rounded-bl-md border border-zinc-200 bg-white text-zinc-700 shadow-[0_2px_8px_rgba(0,0,0,0.025)]"
                    }`}
                  >
                    {textParts.map((part: any, index: number) => (
                      <FormattedText
                        key={`${message.id}-${index}`}
                        text={part.text}
                        isUser={isUser}
                      />
                    ))}

                    {!isUser &&
                      isLoading &&
                      messageIndex === messages.length - 1 &&
                      textParts.length === 0 && <ThinkingIndicator />}
                  </div>

                  {!isUser &&
                    messageIndex === messages.length - 1 &&
                    !isLoading && (
                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                        <button
                          type="button"
                          onClick={() =>
                            onSelect(
                              "I need to speak with someone from support."
                            )
                          }
                          className="text-[11px] font-medium text-zinc-400 transition hover:text-zinc-800"
                        >
                          Talk to support
                        </button>

                        <span className="text-[10px] text-zinc-300">·</span>

                        <span className="flex items-center gap-1.5 text-[10px] text-zinc-400">
                          <ShieldIcon />
                          Knowledge-based answer
                        </span>
                      </div>
                    )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FormattedText({
  text,
  isUser,
}: {
  text: string;
  isUser: boolean;
}) {
  const lines = text.split("\n");

  return (
    <div className="space-y-2">
      {lines.map((line, index) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return <div key={index} className="h-1" />;
        }

        if (trimmed.startsWith("- ") || trimmed.startsWith("• ")) {
          return (
            <div key={index} className="flex gap-2">
              <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-current opacity-50" />
              <span>{formatInlineText(trimmed.slice(2))}</span>
            </div>
          );
        }

        if (/^\d+\.\s/.test(trimmed)) {
          const match = trimmed.match(/^(\d+)\.\s(.*)$/);

          if (match) {
            return (
              <div key={index} className="flex gap-2">
                <span
                  className={`shrink-0 font-medium ${
                    isUser ? "text-zinc-400" : "text-zinc-400"
                  }`}
                >
                  {match[1]}.
                </span>

                <span>{formatInlineText(match[2])}</span>
              </div>
            );
          }
        }

        return <p key={index}>{formatInlineText(line)}</p>;
      })}
    </div>
  );
}

function formatInlineText(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-current">
          {part.slice(2, -2)}
        </strong>
      );
    }

    return <span key={index}>{part}</span>;
  });
}

function ThinkingIndicator() {
  return (
    <div className="flex items-center gap-1.5 py-1">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-300 [animation-delay:-0.3s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-300 [animation-delay:-0.15s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-300" />
    </div>
  );
}

function TopicIcon({ type }: { type: string }) {
  if (type === "Shipping") {
    return <TruckIcon />;
  }

  if (type === "Returns") {
    return <ReturnIcon />;
  }

  if (type === "Warranty") {
    return <ShieldIcon />;
  }

  return <BoxIcon />;
}

function ArrowUpIcon() {
  return (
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
  );
}

function ArrowRightIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill="none"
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
  );
}

function SparkleIcon() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 3L13.8 9.2L20 11L13.8 12.8L12 19L10.2 12.8L4 11L10.2 9.2L12 3Z"
        fill="currentColor"
      />

      <path
        d="M19 16L19.7 18.3L22 19L19.7 19.7L19 22L18.3 19.7L16 19L18.3 18.3L19 16Z"
        fill="currentColor"
        opacity="0.6"
      />
    </svg>
  );
}

function ShieldIcon() {
  return (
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
        strokeLinejoin="round"
      />

      <path
        d="M5.7 8L7.3 9.5L10.5 6.3"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 4.5H9.5V11H2V4.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      <path
        d="M9.5 7H12L14 9V11H9.5V7Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      <circle
        cx="4.5"
        cy="11.5"
        r="1.5"
        stroke="currentColor"
        strokeWidth="1.2"
      />

      <circle
        cx="11.5"
        cy="11.5"
        r="1.5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

function ReturnIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5.5 4L3 6.5L5.5 9"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M3 6.5H9C11.2 6.5 13 8.3 13 10.5V11.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BoxIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2.5 5L8 2.5L13.5 5V11L8 13.5L2.5 11V5Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      <path
        d="M2.8 5L8 7.5L13.2 5M8 7.5V13.2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeWidth="1.2"
      />

      <path
        d="M8 5V8.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      <circle cx="8" cy="11" r="0.7" fill="currentColor" />
    </svg>
  );
}