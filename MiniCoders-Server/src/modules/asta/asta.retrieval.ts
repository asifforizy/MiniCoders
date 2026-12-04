import type { AstaSourceType } from "../../../prisma/generated/prisma/enums";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { openrouter } from "../../lib/openrouter";

export type RetrievedChunk = {
  id: string;
  documentId: string;
  title: string;
  sourceType: AstaSourceType;
  slug: string | null;
  url: string | null;
  content: string;
  metadata: unknown;
  similarity: number;
};

type RawChunkRow = {
  id: string;
  documentId: string;
  title: string;
  sourceType: AstaSourceType;
  slug: string | null;
  url: string | null;
  content: string;
  metadata: unknown;
  similarity: number | string;
};

export type RetrieveOptions = {
  topK?: number;
  threshold?: number;
  signal?: AbortSignal;
};

const vectorLiteral = (vector: number[]) => `[${vector.join(",")}]`;

const semanticSearch = async (
  query: string,
  topK: number,
  signal?: AbortSignal
): Promise<RetrievedChunk[]> => {
  const [vector] = await openrouter.embedTexts([query], signal);
  if (!vector) return [];

  const literal = vectorLiteral(vector);

  const rows = await prisma.$queryRaw<RawChunkRow[]>`
    SELECT
      c."id" AS "id",
      c."documentId" AS "documentId",
      c."content" AS "content",
      d."title" AS "title",
      d."sourceType" AS "sourceType",
      d."slug" AS "slug",
      d."url" AS "url",
      d."metadata" AS "metadata",
      1 - (c."embedding" <=> ${literal}::vector) AS "similarity"
    FROM "asta_knowledge_chunks" c
    JOIN "asta_knowledge_documents" d ON d."id" = c."documentId"
    WHERE c."embedding" IS NOT NULL
    ORDER BY c."embedding" <=> ${literal}::vector
    LIMIT ${topK}
  `;

  return rows.map((row) => ({
    ...row,
    similarity: Number(row.similarity),
  }));
};

const keywordSearch = async (
  query: string,
  topK: number
): Promise<RetrievedChunk[]> => {
  const chunks = await prisma.knowledgeChunk.findMany({
    where: {
      content: { contains: query, mode: "insensitive" },
    },
    orderBy: { chunkIndex: "asc" },
    take: topK,
    include: {
      document: {
        select: {
          id: true,
          title: true,
          sourceType: true,
          slug: true,
          url: true,
          metadata: true,
        },
      },
    },
  });

  return chunks.map((chunk) => ({
    id: chunk.id,
    documentId: chunk.documentId,
    title: chunk.document.title,
    sourceType: chunk.document.sourceType,
    slug: chunk.document.slug,
    url: chunk.document.url,
    content: chunk.content,
    metadata: chunk.document.metadata,
    similarity: 0,
  }));
};

export const retrieveKnowledge = async (
  query: string,
  options: RetrieveOptions = {}
): Promise<RetrievedChunk[]> => {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const topK = options.topK ?? config.asta_retrieval_top_k;
  const threshold =
    options.threshold ?? config.asta_similarity_threshold;

  try {
    const semantic = await semanticSearch(trimmed, topK, options.signal);
    const relevant = semantic.filter((chunk) => chunk.similarity >= threshold);

    if (relevant.length > 0) {
      return relevant;
    }
  } catch (error) {
    if (options.signal?.aborted) throw error;
    console.warn("ASTA semantic retrieval failed, using keyword fallback:", error);
  }

  return keywordSearch(trimmed, topK);
};

export const formatKnowledgeContext = (chunks: RetrievedChunk[]) => {
  if (chunks.length === 0) return "";

  return chunks
    .map((chunk, index) => {
      const sourceLabel =
        chunk.sourceType === "LESSON"
          ? "Lesson"
          : chunk.sourceType === "PROBLEM"
            ? "Coding problem"
            : "Game level";

      return `[Source ${index + 1}] ${sourceLabel}: ${chunk.title}\n${chunk.content}`;
    })
    .join("\n\n---\n\n");
};
