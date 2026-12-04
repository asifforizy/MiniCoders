export type AstaMode = "chat" | "hint" | "explain" | "practice";

export type AstaSourceType = "LESSON" | "PROBLEM" | "GAME_LEVEL";

export type AstaSource = {
  type: AstaSourceType;
  title: string;
  slug: string | null;
  url: string | null;
  similarity: number;
};

export type AstaChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: AstaSource[];
  pending?: boolean;
};

export type AstaConversationSummary = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  preview: string;
};

export type AstaStoredMessage = {
  id: string;
  role: string;
  content: string;
  metadata: unknown;
  createdAt: string;
};

export type AstaConversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: AstaStoredMessage[];
};
