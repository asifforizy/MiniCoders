import crypto from "node:crypto";

import httpStatus from "http-status";

import { AstaMessageRole } from "../../../prisma/generated/prisma/enums";
import type { Prisma } from "../../../prisma/generated/prisma/client";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { openrouter } from "../../lib/openrouter";
import type { ChatMessage } from "../../lib/openrouter";
import { AppError } from "../../utils/AppError";
import type {
  AstaChatMode,
  AstaSourceSummary,
  StreamChatParams,
} from "./asta.interface";
import { buildSystemPrompt } from "./asta.prompt";
import {
  formatKnowledgeContext,
  retrieveKnowledge,
  type RetrievedChunk,
} from "./asta.retrieval";

const deriveTitle = (message: string) => {
  const singleLine = message.replace(/\s+/g, " ").trim();
  if (!singleLine) return "New chat";
  return singleLine.length > 60
    ? `${singleLine.slice(0, 57).trimEnd()}...`
    : singleLine;
};

const toSourceSummary = (chunk: RetrievedChunk): AstaSourceSummary => ({
  type: chunk.sourceType,
  title: chunk.title,
  slug: chunk.slug,
  url: chunk.url,
  similarity: Number(chunk.similarity.toFixed(4)),
});

const toSourceSummaries = (chunks: RetrievedChunk[]): AstaSourceSummary[] => {
  const seen = new Set<string>();
  const summaries: AstaSourceSummary[] = [];

  for (const chunk of chunks) {
    const key = chunk.url ?? `${chunk.sourceType}:${chunk.title}`;
    if (seen.has(key)) continue;

    seen.add(key);
    summaries.push(toSourceSummary(chunk));

    if (summaries.length >= 5) break;
  }

  return summaries;
};

const listConversationsFromDB = async (userId: string) => {
  const conversations = await prisma.conversation.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: 50,
    include: {
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { content: true, role: true, createdAt: true },
      },
      _count: { select: { messages: true } },
    },
  });

  return conversations.map((conversation) => {
    const lastMessage = conversation.messages[0];
    const preview = lastMessage?.content.replace(/\s+/g, " ").trim() ?? "";

    return {
      id: conversation.id,
      title: conversation.title,
      createdAt: conversation.createdAt,
      updatedAt: conversation.updatedAt,
      messageCount: conversation._count.messages,
      preview:
        preview.length > 120 ? `${preview.slice(0, 117)}...` : preview,
    };
  });
};

const createConversationInDB = async (userId: string, title?: string) => {
  return prisma.conversation.create({
    data: {
      userId,
      title: title ?? "New chat",
    },
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

const getConversationFromDB = async (userId: string, conversationId: string) => {
  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
        take: 200,
      },
    },
  });

  if (!conversation) {
    throw new AppError(httpStatus.NOT_FOUND, "Conversation not found");
  }

  return {
    id: conversation.id,
    title: conversation.title,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
    messages: conversation.messages.map((message) => ({
      id: message.id,
      role: message.role.toLowerCase(),
      content: message.content,
      metadata: message.metadata,
      createdAt: message.createdAt,
    })),
  };
};

const deleteConversationFromDB = async (
  userId: string,
  conversationId: string
) => {
  const result = await prisma.conversation.deleteMany({
    where: { id: conversationId, userId },
  });

  if (result.count === 0) {
    throw new AppError(httpStatus.NOT_FOUND, "Conversation not found");
  }

  return { id: conversationId };
};

const streamChat = async (params: StreamChatParams) => {
  const mode: AstaChatMode = params.mode ?? "chat";
  const { userId, signal } = params;

  let conversation = params.conversationId
    ? await prisma.conversation.findFirst({
        where: { id: params.conversationId, userId },
        select: { id: true, title: true },
      })
    : null;

  if (params.conversationId && !conversation) {
    throw new AppError(httpStatus.NOT_FOUND, "Conversation not found");
  }

  if (!conversation) {
    conversation = await prisma.conversation.create({
      data: {
        userId,
        title: deriveTitle(params.message),
      },
      select: { id: true, title: true },
    });
  }

  const history = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "desc" },
    take: config.asta_chat_max_history,
    select: { role: true, content: true },
  });
  history.reverse();

  const chunks = await retrieveKnowledge(params.message, { signal });
  const context = formatKnowledgeContext(chunks);
  const sources = toSourceSummaries(chunks);

  const messages: ChatMessage[] = [
    {
      role: "system",
      content: buildSystemPrompt({ mode, context }),
    },
    ...history.map<ChatMessage>((message) => ({
      role:
        message.role === AstaMessageRole.USER ? "user" : "assistant",
      content: message.content,
    })),
    { role: "user", content: params.message },
  ];

  const userMessage = await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: AstaMessageRole.USER,
      content: params.message,
    },
    select: { id: true },
  });

  const assistantMessageId = crypto.randomUUID();

  params.onMeta({
    conversationId: conversation.id,
    userMessageId: userMessage.id,
    assistantMessageId,
    sources,
  });

  let fullContent = "";

  await openrouter.chatStream(
    messages,
    (delta) => {
      fullContent += delta;
      params.onDelta(delta);
    },
    { signal }
  );

  const finalContent = fullContent.trim()
    ? fullContent
    : "I'm sorry, I could not come up with an answer just now. Please try asking in a different way.";

  await prisma.message.create({
    data: {
      id: assistantMessageId,
      conversationId: conversation.id,
      role: AstaMessageRole.ASSISTANT,
      content: finalContent,
      metadata: { sources } as Prisma.InputJsonValue,
    },
  });

  const title =
    conversation.title === "New chat"
      ? deriveTitle(params.message)
      : conversation.title;

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { title, updatedAt: new Date() },
  });

  return {
    conversationId: conversation.id,
    assistantMessageId,
    content: fullContent,
    sources,
  };
};

export const astaService = {
  listConversationsFromDB,
  createConversationInDB,
  getConversationFromDB,
  deleteConversationFromDB,
  streamChat,
};
