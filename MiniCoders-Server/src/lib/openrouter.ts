import httpStatus from "http-status";

import config from "../config";
import { AppError } from "../utils/AppError";

export type ChatRole = "system" | "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

type OpenRouterErrorBody = {
  error?: { message?: string; code?: number | string; type?: string };
  message?: string;
};

const requestHeaders = () => {
  if (!config.openrouter_api_key) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "OPENROUTER_API_KEY is not configured on the server"
    );
  }

  return {
    Authorization: `Bearer ${config.openrouter_api_key}`,
    "Content-Type": "application/json",
    "HTTP-Referer": config.app_url ?? "http://localhost:3000",
    "X-Title": "MiniCoders ASTA",
  };
};

const createAbort = (external?: AbortSignal) => {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort(new Error("OpenRouter request timed out"));
  }, config.asta_request_timeout_ms);

  const forwardAbort = () => controller.abort(external?.reason);

  if (external) {
    if (external.aborted) {
      controller.abort(external.reason);
    } else {
      external.addEventListener("abort", forwardAbort, { once: true });
    }
  }

  return {
    controller,
    cleanup: () => {
      clearTimeout(timer);
      external?.removeEventListener("abort", forwardAbort);
    },
  };
};

const readError = async (res: Response) => {
  const body = (await res.json().catch(() => null)) as
    | OpenRouterErrorBody
    | null;

  const message =
    body?.error?.message ?? body?.message ?? `OpenRouter error ${res.status}`;

  if (res.status === 402) {
    return new AppError(
      httpStatus.PAYMENT_REQUIRED,
      "ASTA is unavailable because the AI provider has no credits."
    );
  }

  if (res.status === 401 || res.status === 403) {
    return new AppError(
      httpStatus.BAD_GATEWAY,
      "ASTA could not authenticate with the AI provider."
    );
  }

  return new AppError(
    res.status >= 500 ? httpStatus.BAD_GATEWAY : httpStatus.BAD_REQUEST,
    message
  );
};

const embeddingsUrl = () => `${config.openrouter_base_url}/embeddings`;
const chatUrl = () => `${config.openrouter_base_url}/chat/completions`;

export const embedTexts = async (
  inputs: string[],
  signal?: AbortSignal
): Promise<number[][]> => {
  if (inputs.length === 0) return [];

  const { controller, cleanup } = createAbort(signal);

  try {
    const res = await fetch(embeddingsUrl(), {
      method: "POST",
      headers: requestHeaders(),
      body: JSON.stringify({
        model: config.openrouter_embedding_model,
        input: inputs,
        dimensions: config.openrouter_embedding_dimensions,
        encoding_format: "float",
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw await readError(res);
    }

    const json = (await res.json()) as {
      data?: Array<{ embedding: number[]; index: number }>;
    };

    const rows = Array.isArray(json.data) ? [...json.data] : [];
    rows.sort((a, b) => a.index - b.index);

    return rows.map((row) => row.embedding);
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      `Embedding request failed: ${(error as Error).message}`
    );
  } finally {
    cleanup();
  }
};

type ChatOptions = {
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
};

export const chat = async (
  messages: ChatMessage[],
  options: ChatOptions = {}
): Promise<string> => {
  const { controller, cleanup } = createAbort(options.signal);

  try {
    const res = await fetch(chatUrl(), {
      method: "POST",
      headers: requestHeaders(),
      body: JSON.stringify({
        model: config.openrouter_chat_model,
        messages,
        temperature:
          options.temperature ?? config.asta_chat_temperature,
        max_tokens: options.maxTokens ?? config.asta_chat_max_tokens,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw await readError(res);
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    return json.choices?.[0]?.message?.content ?? "";
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      `Chat request failed: ${(error as Error).message}`
    );
  } finally {
    cleanup();
  }
};

export const chatStream = async (
  messages: ChatMessage[],
  onDelta: (text: string) => void,
  options: ChatOptions = {}
): Promise<void> => {
  const { controller, cleanup } = createAbort(options.signal);

  try {
    const res = await fetch(chatUrl(), {
      method: "POST",
      headers: requestHeaders(),
      body: JSON.stringify({
        model: config.openrouter_chat_model,
        messages,
        temperature:
          options.temperature ?? config.asta_chat_temperature,
        max_tokens: options.maxTokens ?? config.asta_chat_max_tokens,
        stream: true,
      }),
      signal: controller.signal,
    });

    if (!res.ok || !res.body) {
      throw await readError(res);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    const handleLine = (line: string) => {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith("data:")) return false;

      const payload = trimmed.slice(5).trim();
      if (payload === "[DONE]") return true;

      try {
        const parsed = JSON.parse(payload) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = parsed.choices?.[0]?.delta?.content;
        if (typeof delta === "string" && delta.length > 0) {
          onDelta(delta);
        }
      } catch {
        // Ignore incomplete JSON fragments; they are completed on the next read.
      }

      return false;
    };

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (handleLine(line)) return;
      }
    }

    if (buffer) {
      handleLine(buffer);
    }
  } catch (error) {
    if (error instanceof AppError) throw error;
    if (controller.signal.aborted) {
      throw new AppError(
        httpStatus.REQUEST_TIMEOUT,
        "ASTA took too long to respond. Please try again."
      );
    }
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      `Chat streaming failed: ${(error as Error).message}`
    );
  } finally {
    cleanup();
  }
};

export const openrouter = {
  embedTexts,
  chat,
  chatStream,
};
