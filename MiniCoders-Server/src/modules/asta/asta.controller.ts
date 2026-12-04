import type { Request, Response } from "express";
import httpStatus from "http-status";

import { AppError } from "../../utils/AppError";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { ingestKnowledgeBase } from "./asta.ingest";
import type { AstaChatBody } from "./asta.interface";
import { astaService } from "./asta.service";

const streamEvent = (res: Response, event: string, data: unknown) => {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
};

const chat = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Authentication required");
  }

  const body = req.body as AstaChatBody;
  const abort = new AbortController();

  res.status(httpStatus.OK);
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  const onClose = () => {
    if (!res.writableEnded) abort.abort();
  };
  res.on("close", onClose);

  try {
    const result = await astaService.streamChat({
      userId: req.user.userId,
      message: body.message,
      conversationId: body.conversationId,
      mode: body.mode,
      signal: abort.signal,
      onMeta: (meta) => streamEvent(res, "meta", meta),
      onDelta: (text) => streamEvent(res, "delta", { text }),
    });

    streamEvent(res, "done", {
      conversationId: result.conversationId,
      assistantMessageId: result.assistantMessageId,
      sources: result.sources,
    });
    res.end();
  } catch (error) {
    if (!(error instanceof AppError)) {
      console.error("ASTA chat failed:", error);
    }

    const message =
      error instanceof AppError
        ? error.message
        : "ASTA ran into a problem. Please try again in a moment.";

    streamEvent(res, "error", { message });
    res.end();
  } finally {
    res.off("close", onClose);
  }
});

const listConversations = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Authentication required");
  }

  const conversations = await astaService.listConversationsFromDB(
    req.user.userId
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Conversations fetched successfully",
    data: conversations,
  });
});

const createConversation = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Authentication required");
  }

  const { title } = req.body as { title?: string };
  const conversation = await astaService.createConversationInDB(
    req.user.userId,
    title
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: "Conversation created successfully",
    data: conversation,
  });
});

const getConversation = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Authentication required");
  }

  const conversation = await astaService.getConversationFromDB(
    req.user.userId,
    req.params.id as string
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Conversation fetched successfully",
    data: conversation,
  });
});

const deleteConversation = catchAsync(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(httpStatus.UNAUTHORIZED, "Authentication required");
  }

  const result = await astaService.deleteConversationFromDB(
    req.user.userId,
    req.params.id as string
  );

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: "Conversation deleted successfully",
    data: result,
  });
});

const ingest = catchAsync(async (_req: Request, res: Response) => {
  const result = await ingestKnowledgeBase({ log: console.log });

  sendResponse(res, {
    success: result.failures.length === 0,
    statusCode: result.failures.length === 0
      ? httpStatus.OK
      : httpStatus.MULTI_STATUS,
    message:
      result.failures.length === 0
        ? "ASTA knowledge base ingested successfully"
        : "ASTA knowledge base ingested with some failures",
    data: result,
  });
});

export const astaController = {
  chat,
  listConversations,
  createConversation,
  getConversation,
  deleteConversation,
  ingest,
};
