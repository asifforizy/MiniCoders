import type { AstaSourceType } from "../../../prisma/generated/prisma/enums";

export type AstaChatMode = "chat" | "hint" | "explain" | "practice";

export type AstaChatBody = {
  message: string;
  conversationId?: string;
  mode?: AstaChatMode;
};

export type AstaSourceSummary = {
  type: AstaSourceType;
  title: string;
  slug: string | null;
  url: string | null;
  similarity: number;
};

export type AstaChatMeta = {
  conversationId: string;
  userMessageId: string;
  assistantMessageId: string;
  sources: AstaSourceSummary[];
};

export type StreamChatParams = {
  userId: string;
  message: string;
  conversationId?: string;
  mode?: AstaChatMode;
  signal?: AbortSignal;
  onMeta: (meta: AstaChatMeta) => void;
  onDelta: (text: string) => void;
};
