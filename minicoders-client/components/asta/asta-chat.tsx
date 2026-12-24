"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  Bot,
  Code2,
  Gamepad2,
  History,
  Loader2,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "cn";

import { AstaMarkdown } from "./asta-markdown";
import type {
  AstaChatMessage,
  AstaConversation,
  AstaConversationSummary,
  AstaMode,
  AstaSource,
} from "./types";

const MODES: Array<{ value: AstaMode; label: string }> = [
  { value: "chat", label: "Chat" },
  { value: "hint", label: "Hint" },
  { value: "explain", label: "Explain" },
  { value: "practice", label: "Practice" },
];

const SUGGESTIONS: Array<{ text: string; mode: AstaMode }> = [
  { text: "Explain Python lists with a simple example.", mode: "explain" },
  { text: "How do I debug a syntax error in JavaScript?", mode: "chat" },
  { text: "Give me a hint for the problem I am working on.", mode: "hint" },
  { text: "Ask me a beginner practice question about loops.", mode: "practice" },
];

type MetaPayload = {
  conversationId: string;
  userMessageId: string;
  assistantMessageId: string;
  sources?: AstaSource[];
};

type StreamHandlers = {
  onMeta: (meta: MetaPayload) => void;
  onDelta: (text: string) => void;
  onDone: () => void;
};

const isAstaSource = (value: unknown): value is AstaSource => {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<AstaSource>;
  return typeof item.title === "string" && typeof item.type === "string";
};

const extractSources = (metadata: unknown): AstaSource[] => {
  if (!metadata || typeof metadata !== "object") return [];
  const raw = (metadata as { sources?: unknown }).sources;
  if (!Array.isArray(raw)) return [];

  const seen = new Set<string>();
  const sources: AstaSource[] = [];

  for (const value of raw) {
    if (!isAstaSource(value)) continue;

    const key = value.url ?? `${value.type}:${value.title}`;
    if (seen.has(key)) continue;

    seen.add(key);
    sources.push(value);
  }

  return sources;
};

const formatWhen = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const minutes = Math.round((Date.now() - date.getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString();
};

async function consumeStream(
  body: ReadableStream<Uint8Array>,
  handlers: StreamHandlers
) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let eventName = "message";
  let dataLines: string[] = [];

  const dispatch = () => {
    if (dataLines.length === 0) {
      eventName = "message";
      return;
    }

    const raw = dataLines.join("\n");
    const currentEvent = eventName;
    dataLines = [];
    eventName = "message";

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return;
    }

    if (currentEvent === "meta") {
      handlers.onMeta(parsed as MetaPayload);
    } else if (currentEvent === "delta") {
      handlers.onDelta((parsed as { text?: string }).text ?? "");
    } else if (currentEvent === "done") {
      handlers.onDone();
    } else if (currentEvent === "error") {
      throw new Error(
        (parsed as { message?: string }).message ??
          "ASTA ran into a problem. Please try again."
      );
    }
  };

  const handleLine = (line: string) => {
    const clean = line.replace(/\r$/, "");
    if (clean === "") {
      dispatch();
      return;
    }
    if (clean.startsWith("event:")) {
      eventName = clean.slice(6).trim();
      return;
    }
    if (clean.startsWith("data:")) {
      dataLines.push(clean.slice(5).replace(/^ /, ""));
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      handleLine(line);
    }
  }

  buffer += decoder.decode();
  if (buffer) {
    for (const line of buffer.split("\n")) {
      handleLine(line);
    }
    dispatch();
  }
}

const TypingDots = () => (
  <div className="flex items-center gap-1 py-1" aria-label="ASTA is typing">
    {[0, 150, 300].map((delay) => (
      <span
        key={delay}
        className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
        style={{ animationDelay: `${delay}ms` }}
      />
    ))}
  </div>
);

const SourceChips = ({ sources }: { sources: AstaSource[] }) => {
  if (sources.length === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {sources.slice(0, 4).map((source, index) => {
        const Icon =
          source.type === "LESSON"
            ? BookOpen
            : source.type === "GAME_LEVEL"
              ? Gamepad2
              : Code2;

        const label = (
          <>
            <Icon className="size-3" />
            <span className="max-w-[190px] truncate">{source.title}</span>
          </>
        );

        const className =
          "inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/70 px-2 py-0.5 text-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

        return source.url ? (
          <Link key={`${source.url}-${index}`} href={source.url} className={className}>
            {label}
          </Link>
        ) : (
          <span key={`${source.title}-${index}`} className={className}>
            {label}
          </span>
        );
      })}
    </div>
  );
};

type ConversationListProps = {
  conversations: AstaConversationSummary[];
  activeId: string | null;
  disabled: boolean;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
};

const ConversationList = ({
  conversations,
  activeId,
  disabled,
  onOpen,
  onDelete,
}: ConversationListProps) => {
  if (conversations.length === 0) {
    return (
      <p className="px-3 py-6 text-center text-xs text-muted-foreground">
        No chats yet. Ask ASTA something to get started.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      {conversations.map((conversation) => {
        const isActive = conversation.id === activeId;

        return (
          <div
            key={conversation.id}
            className={cn(
              "group flex items-start gap-1 rounded-lg px-1 transition-colors",
              isActive ? "bg-primary/10" : "hover:bg-muted"
            )}
          >
            <button
              type="button"
              disabled={disabled}
              onClick={() => onOpen(conversation.id)}
              className="min-w-0 flex-1 rounded-lg px-2 py-2 text-left disabled:opacity-60"
            >
              <p
                className={cn(
                  "truncate text-sm",
                  isActive
                    ? "font-semibold text-brand-purple-text"
                    : "font-medium text-foreground"
                )}
              >
                {conversation.title}
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {conversation.preview || "No messages yet"}
                {conversation.updatedAt
                  ? ` · ${formatWhen(conversation.updatedAt)}`
                  : ""}
              </p>
            </button>

            <button
              type="button"
              disabled={disabled}
              onClick={() => onDelete(conversation.id)}
              aria-label={`Delete ${conversation.title}`}
              className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive disabled:opacity-40 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export function AstaChat() {
  const [conversations, setConversations] = useState<AstaConversationSummary[]>(
    []
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AstaChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<AstaMode>("chat");
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const idCounterRef = useRef(0);

  const loadConversations = useCallback(async () => {
    try {
      const response = await fetch("/api/asta/conversations", {
        cache: "no-store",
      });

      if (response.status === 401) {
        setNeedsAuth(true);
        return;
      }

      if (!response.ok) return;

      const payload = (await response.json()) as {
        data?: AstaConversationSummary[];
      };

      setConversations(payload.data ?? []);
    } catch {
      // A failed sidebar refresh should not interrupt the chat.
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadConversations();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadConversations]);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) {
      element.scrollTop = element.scrollHeight;
    }
  }, [messages, isStreaming]);

  const startNewChat = () => {
    if (isStreaming) return;
    setActiveId(null);
    setMessages([]);
    setInput("");
    setError(null);
    setMobileHistoryOpen(false);
    window.requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const openConversation = async (id: string) => {
    if (isStreaming || id === activeId) {
      setMobileHistoryOpen(false);
      return;
    }

    setIsLoadingConversation(true);
    setError(null);
    setMobileHistoryOpen(false);

    try {
      const response = await fetch(`/api/asta/conversations/${id}`, {
        cache: "no-store",
      });

      if (response.status === 401) {
        setNeedsAuth(true);
        return;
      }

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(payload?.message ?? "Could not load this chat.");
      }

      const payload = (await response.json()) as { data: AstaConversation };

      setActiveId(id);
      setMessages(
        payload.data.messages
          .filter(
            (message) => message.role === "user" || message.role === "assistant"
          )
          .map((message) => ({
            id: message.id,
            role: message.role as "user" | "assistant",
            content: message.content,
            sources: extractSources(message.metadata),
          }))
      );
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load this chat."
      );
    } finally {
      setIsLoadingConversation(false);
    }
  };

  const deleteConversation = async (id: string) => {
    if (isStreaming) return;

    const confirmed = window.confirm("Delete this chat? This cannot be undone.");
    if (!confirmed) return;

    try {
      const response = await fetch(`/api/asta/conversations/${id}`, {
        method: "DELETE",
      });

      if (response.status === 401) {
        setNeedsAuth(true);
        return;
      }

      if (!response.ok) {
        throw new Error("Could not delete this chat.");
      }

      setConversations((current) =>
        current.filter((conversation) => conversation.id !== id)
      );

      if (activeId === id) {
        setActiveId(null);
        setMessages([]);
      }
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete this chat."
      );
    }
  };

  const sendMessage = async (raw?: string, selectedMode?: AstaMode) => {
    const trimmed = (raw ?? input).trim();

    if (!trimmed || isStreaming || needsAuth) return;

    if (trimmed.length > 4000) {
      setError("Please keep your question under 4000 characters.");
      return;
    }

    const effectiveMode = selectedMode ?? mode;
    setError(null);

    idCounterRef.current += 1;
    const localAssistantId = `pending-${idCounterRef.current}`;
    const userMessage: AstaChatMessage = {
      id: `user-${idCounterRef.current}`,
      role: "user",
      content: trimmed,
    };

    setMessages((current) => [
      ...current,
      userMessage,
      {
        id: localAssistantId,
        role: "assistant",
        content: "",
        pending: true,
      },
    ]);
    setInput("");
    setIsStreaming(true);

    try {
      const response = await fetch("/api/asta/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          conversationId: activeId ?? undefined,
          mode: effectiveMode,
        }),
      });

      if (response.status === 401) {
        setNeedsAuth(true);
        setMessages((current) =>
          current.filter(
            (message) =>
              message.id !== userMessage.id &&
              message.id !== localAssistantId
          )
        );
        return;
      }

      if (!response.ok || !response.body) {
        const payload = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        throw new Error(
          payload?.message ?? "ASTA could not start responding."
        );
      }

      await consumeStream(response.body, {
        onMeta: (meta) => {
          setActiveId(meta.conversationId);
          setMessages((current) =>
            current.map((message) =>
              message.id === localAssistantId
                ? { ...message, sources: meta.sources ?? [] }
                : message
            )
          );
        },
        onDelta: (text) => {
          setMessages((current) =>
            current.map((message) =>
              message.id === localAssistantId
                ? {
                    ...message,
                    content: message.content + text,
                    pending: false,
                  }
                : message
            )
          );
        },
        onDone: () => undefined,
      });
    } catch (streamError) {
      setError(
        streamError instanceof Error
          ? streamError.message
          : "ASTA ran into a problem. Please try again."
      );
      setMessages((current) =>
        current
          .filter(
            (message) =>
              message.id !== localAssistantId || message.content.length > 0
          )
          .map((message) =>
            message.id === localAssistantId
              ? { ...message, pending: false }
              : message
          )
      );
    } finally {
      setIsStreaming(false);
      void loadConversations();
      window.requestAnimationFrame(() => textareaRef.current?.focus());
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  const handleSuggestion = (suggestion: { text: string; mode: AstaMode }) => {
    setMode(suggestion.mode);
    void sendMessage(suggestion.text, suggestion.mode);
  };

  return (
    <div className="flex h-[calc(100dvh-7.5rem)] min-h-[560px] w-full overflow-hidden rounded-2xl border border-border/70 bg-card/80 shadow-soft backdrop-blur-sm">
      <aside className="hidden w-72 shrink-0 flex-col border-r border-border/60 bg-muted/20 md:flex">
        <div className="flex items-center justify-between gap-2 px-3 py-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="size-4 text-brand-purple-text" />
            <span className="text-sm font-semibold">Your chats</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={startNewChat}
            aria-label="New chat"
            disabled={isStreaming}
          >
            <Plus className="size-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-3">
          <ConversationList
            conversations={conversations}
            activeId={activeId}
            disabled={isStreaming}
            onOpen={(id) => void openConversation(id)}
            onDelete={(id) => void deleteConversation(id)}
          />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2.5 border-b border-border/60 px-3 py-3 sm:px-4">
          <Sheet open={mobileHistoryOpen} onOpenChange={setMobileHistoryOpen}>
            <SheetTrigger
              render={
                <button
                  type="button"
                  className="flex size-9 items-center justify-center rounded-lg hover:bg-muted md:hidden"
                  aria-label="Open chat history"
                />
              }
            >
              <History className="size-5" />
            </SheetTrigger>

            <SheetContent side="left" className="w-80 gap-2">
              <SheetHeader>
                <SheetTitle>Your chats</SheetTitle>
              </SheetHeader>

              <div className="px-3">
                <Button
                  type="button"
                  onClick={startNewChat}
                  className="w-full rounded-lg"
                  disabled={isStreaming}
                >
                  <Plus className="size-4" />
                  New chat
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto px-2 pb-3">
                <ConversationList
                  conversations={conversations}
                  activeId={activeId}
                  disabled={isStreaming}
                  onOpen={(id) => void openConversation(id)}
                  onDelete={(id) => void deleteConversation(id)}
                />
              </div>
            </SheetContent>
          </Sheet>

          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-brand-foreground shadow-glow">
            <Bot className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-semibold">ASTA</h1>
              <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-purple-text">
                Tutor
              </span>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              Friendly coding help for MiniCoders
            </p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={startNewChat}
            aria-label="New chat"
            disabled={isStreaming}
            className="md:hidden"
          >
            <Plus className="size-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={startNewChat}
            disabled={isStreaming}
            className="hidden gap-1 md:inline-flex"
          >
            <Plus className="size-4" />
            New chat
          </Button>
        </header>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-3 py-4 sm:px-5"
        >
          {needsAuth ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-gradient-brand text-brand-foreground shadow-glow">
                <Bot className="size-7" />
              </div>
              <h2 className="text-lg font-semibold">Log in to chat with ASTA</h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                ASTA keeps your chats private, so you need to be signed in to
                ask questions.
              </p>
              <Button
                className="mt-5 rounded-lg bg-gradient-brand font-semibold text-brand-foreground shadow-glow"
                nativeButton={false}
                render={<Link href="/login" />}
              >
                Go to login
              </Button>
            </div>
          ) : isLoadingConversation ? (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <Loader2 className="size-5 animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center px-2 text-center">
              <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-gradient-brand text-brand-foreground shadow-glow">
                <Sparkles className="size-7" />
              </div>
              <h2 className="text-lg font-semibold">Hi, I am ASTA</h2>
              <p className="mt-2 max-w-md text-sm text-muted-foreground">
                Your friendly coding tutor. Ask me about Python, JavaScript, a
                lesson, or a tricky problem. I will give hints and explanations,
                not full answers.
              </p>

              <div className="mt-6 grid w-full max-w-xl gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion.text}
                    type="button"
                    onClick={() => handleSuggestion(suggestion)}
                    className="rounded-xl border border-border/70 bg-background/70 px-3 py-2.5 text-left text-sm transition-colors hover:border-primary/40 hover:bg-primary/5"
                  >
                    <span className="flex items-center gap-2 font-medium text-foreground">
                      <Sparkles className="size-3.5 text-brand-purple-text" />
                      {suggestion.mode === "hint"
                        ? "Need a hint?"
                        : suggestion.mode === "practice"
                          ? "Practice time"
                          : suggestion.mode === "explain"
                            ? "Explain it"
                            : "Ask ASTA"}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {suggestion.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
              {messages.map((message) => {
                const isUser = message.role === "user";

                return (
                  <div
                    key={message.id}
                    className={cn(
                      "flex items-start gap-2.5",
                      isUser && "flex-row-reverse"
                    )}
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
                        isUser
                          ? "bg-muted text-muted-foreground"
                          : "bg-gradient-brand text-brand-foreground"
                      )}
                    >
                      {isUser ? (
                        <User className="size-4" />
                      ) : (
                        <Bot className="size-4" />
                      )}
                    </div>

                    <div
                      className={cn(
                        "min-w-0",
                        isUser
                          ? "max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-primary-foreground"
                          : "max-w-full flex-1 rounded-2xl rounded-tl-sm bg-muted/50 px-4 py-3"
                      )}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">
                          {message.content}
                        </p>
                      ) : message.pending && !message.content ? (
                        <TypingDots />
                      ) : (
                        <AstaMarkdown content={message.content} />
                      )}

                      {!isUser &&
                        message.pending &&
                        message.content.length > 0 && (
                          <span className="ml-0.5 inline-block h-4 w-1 animate-pulse bg-primary align-middle" />
                        )}

                      {!isUser && message.sources && (
                        <SourceChips sources={message.sources} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {error && (
          <div className="mx-3 mb-1 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive sm:mx-5">
            <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="ml-auto shrink-0 font-medium underline underline-offset-2"
            >
              Dismiss
            </button>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="border-t border-border/60 px-3 py-3 sm:px-5"
        >
          <div className="mx-auto w-full max-w-3xl">
            <div className="mb-2 flex flex-wrap items-center gap-1.5">
              {MODES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={mode === item.value}
                  onClick={() => setMode(item.value)}
                  disabled={isStreaming || needsAuth}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-50",
                    mode === item.value
                      ? "border-primary/30 bg-primary/10 text-brand-purple-text"
                      : "border-border/70 text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </button>
              ))}
              <span className="ml-auto hidden text-[11px] text-muted-foreground sm:inline">
                Enter to send · Shift+Enter for a new line
              </span>
            </div>

            <div className="flex items-end gap-2 rounded-xl border border-border/70 bg-background p-2 transition-colors focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask ASTA about code, a lesson, or a problem..."
                rows={1}
                maxLength={4000}
                disabled={isStreaming || needsAuth}
                className="max-h-40 min-h-9 flex-1 resize-none border-0 bg-transparent p-1.5 shadow-none focus-visible:ring-0 dark:bg-transparent"
              />

              <Button
                type="submit"
                size="icon-lg"
                disabled={!input.trim() || isStreaming || needsAuth}
                className="shrink-0 rounded-lg bg-gradient-brand text-brand-foreground shadow-glow"
                aria-label="Send message"
              >
                {isStreaming ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Send className="size-4" />
                )}
              </Button>
            </div>

            <p className="mt-1.5 text-[11px] text-muted-foreground">
              ASTA gives hints and explanations, not full answers. Always check
              code before you use it.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
