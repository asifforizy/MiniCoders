import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { AstaSourceType } from "../../../prisma/generated/prisma/enums";
import type { Prisma } from "../../../prisma/generated/prisma/client";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { openrouter } from "../../lib/openrouter";

type LessonBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "code"; code: string; caption?: string; output?: string }
  | {
      type: "note";
      title: string;
      text: string;
      tone?: "tip" | "warning" | "info";
    }
  | { type: "table"; headers: string[]; rows: string[][] };

type LessonSnapshot = {
  slug: string;
  order: number;
  module: string;
  title: string;
  summary: string;
  description: string;
  readTime: string;
  objectives: string[];
  blocks: LessonBlock[];
  keyPoints: string[];
  practice: string;
};

export type KnowledgeSource = {
  sourceType: AstaSourceType;
  sourceId: string;
  title: string;
  slug: string | null;
  url: string | null;
  metadata: Record<string, unknown>;
  text: string;
};

export type IngestResult = {
  documents: number;
  created: number;
  updated: number;
  skipped: number;
  chunks: number;
  failures: Array<{ sourceType: AstaSourceType; sourceId: string; error: string }>;
};

type IngestOptions = {
  log?: (message: string) => void;
};

const lessonsPath = path.join(
  process.cwd(),
  "prisma",
  "content",
  "python-lessons.json"
);

const normalizeWhitespace = (value: string) =>
  value.replace(/\r\n/g, "\n").replace(/[ \t]+$/gm, "").trim();

const renderBlocks = (blocks: LessonBlock[]) => {
  const parts: string[] = [];

  for (const block of blocks) {
    switch (block.type) {
      case "paragraph":
        parts.push(block.text);
        break;
      case "heading":
        parts.push(`## ${block.text}`);
        break;
      case "list":
        parts.push(
          block.items
            .map((item, index) =>
              block.ordered ? `${index + 1}. ${item}` : `- ${item}`
            )
            .join("\n")
        );
        break;
      case "code": {
        const caption = block.caption ? `Code example: ${block.caption}\n` : "";
        const output = block.output ? `\nOutput:\n${block.output}` : "";
        parts.push(`${caption}\`\`\`python\n${block.code}\n\`\`\`${output}`);
        break;
      }
      case "note":
        parts.push(`> ${block.title}: ${block.text}`);
        break;
      case "table": {
        const header = `| ${block.headers.join(" | ")} |`;
        const divider = `| ${block.headers.map(() => "---").join(" | ")} |`;
        const rows = block.rows.map((row) => `| ${row.join(" | ")} |`);
        parts.push([header, divider, ...rows].join("\n"));
        break;
      }
      default:
        break;
    }
  }

  return parts.join("\n\n");
};

const buildLessonSources = (): KnowledgeSource[] => {
  if (!fs.existsSync(lessonsPath)) {
    throw new Error(
      "Lesson snapshot is missing. Run `npm run asta:sync-lessons` first."
    );
  }

  const lessons = JSON.parse(
    fs.readFileSync(lessonsPath, "utf8")
  ) as LessonSnapshot[];

  return lessons.map((lesson) => {
    const sections = [
      `# ${lesson.title}`,
      `Module: ${lesson.module}`,
      `Summary: ${lesson.summary}`,
      lesson.description,
      "## Learning objectives",
      lesson.objectives.map((objective) => `- ${objective}`).join("\n"),
      renderBlocks(lesson.blocks),
      "## Key points",
      lesson.keyPoints.map((point) => `- ${point}`).join("\n"),
      `## Practice\n${lesson.practice}`,
    ];

    return {
      sourceType: AstaSourceType.LESSON,
      sourceId: lesson.slug,
      title: lesson.title,
      slug: lesson.slug,
      url: `/learn/${lesson.slug}`,
      metadata: {
        module: lesson.module,
        order: lesson.order,
        readTime: lesson.readTime,
      },
      text: normalizeWhitespace(sections.filter(Boolean).join("\n\n")),
    };
  });
};

const buildProblemSources = async (): Promise<KnowledgeSource[]> => {
  const problems = await prisma.problem.findMany({
    where: { isPublished: true },
    orderBy: { number: "asc" },
    include: {
      testCases: {
        where: { isPublic: true },
        orderBy: { order: "asc" },
        select: { input: true, expectedOutput: true, explanation: true },
      },
    },
  });

  return problems.map((problem) => {
    const testCaseLines = problem.testCases
      .map((testCase, index) => {
        const explanation = testCase.explanation
          ? `\nExplanation: ${testCase.explanation}`
          : "";
        return `Example ${index + 1}\nInput:\n${testCase.input}\nExpected output:\n${testCase.expectedOutput}${explanation}`;
      })
      .join("\n\n");

    const sections = [
      `# ${problem.title}`,
      `Difficulty: ${problem.difficulty}`,
      problem.topic ? `Topic: ${problem.topic}` : "",
      problem.description,
      problem.inputFormat ? `## Input format\n${problem.inputFormat}` : "",
      problem.outputFormat ? `## Output format\n${problem.outputFormat}` : "",
      problem.constraints ? `## Constraints\n${problem.constraints}` : "",
      problem.hints.length > 0
        ? `## Hints\n${problem.hints.map((hint) => `- ${hint}`).join("\n")}`
        : "",
      testCaseLines ? `## Public examples\n${testCaseLines}` : "",
    ];

    return {
      sourceType: AstaSourceType.PROBLEM,
      sourceId: problem.id,
      title: problem.title,
      slug: problem.slug,
      url: `/problems/${problem.slug}`,
      metadata: {
        number: problem.number,
        difficulty: problem.difficulty,
        topic: problem.topic,
        points: problem.points,
      },
      text: normalizeWhitespace(sections.filter(Boolean).join("\n\n")),
    };
  });
};

const buildGameSources = async (): Promise<KnowledgeSource[]> => {
  const games = await prisma.game.findMany({
    where: { isPublished: true },
    include: {
      levels: { orderBy: { order: "asc" } },
    },
  });

  const sources: KnowledgeSource[] = [];

  for (const game of games) {
    for (const level of game.levels) {
      const sections = [
        `# ${game.title}: ${level.title}`,
        `Game: ${game.title}`,
        `Game description: ${game.description}`,
        `Level summary: ${level.summary}`,
        `## Mission\n${level.mission}`,
        level.hints.length > 0
          ? `## Hints\n${level.hints.map((hint) => `- ${hint}`).join("\n")}`
          : "",
        level.commands.length > 0
          ? `## Commands\n${level.commands.map((command) => `- ${command}`).join("\n")}`
          : "",
        `## Starter code\n\`\`\`python\n${level.starterCode}\n\`\`\``,
        `## Objectives\n${JSON.stringify(level.objectives, null, 2)}`,
      ];

      sources.push({
        sourceType: AstaSourceType.GAME_LEVEL,
        sourceId: level.id,
        title: `${game.title}: ${level.title}`,
        slug: level.slug,
        url: `/games/${game.slug}/play/${level.id}`,
        metadata: {
          gameSlug: game.slug,
          gameTitle: game.title,
          levelOrder: level.order,
        },
        text: normalizeWhitespace(sections.filter(Boolean).join("\n\n")),
      });
    }
  }

  return sources;
};

export const collectKnowledgeSources = async (): Promise<KnowledgeSource[]> => {
  const [lessons, problems, games] = await Promise.all([
    Promise.resolve(buildLessonSources()),
    buildProblemSources(),
    buildGameSources(),
  ]);

  return [...lessons, ...problems, ...games];
};

const hashSource = (source: KnowledgeSource) =>
  crypto
    .createHash("sha256")
    .update(`${source.sourceType}|${source.sourceId}|${source.text}`)
    .digest("hex");

export const chunkText = (
  text: string,
  maxChars: number,
  overlapChars: number
): string[] => {
  const normalized = normalizeWhitespace(text);
  if (!normalized) return [];
  if (normalized.length <= maxChars) return [normalized];

  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";

  const flush = () => {
    const trimmed = current.trim();
    if (trimmed) chunks.push(trimmed);
    current = "";
  };

  for (const paragraph of paragraphs) {
    if (paragraph.length > maxChars) {
      flush();

      let start = 0;
      while (start < paragraph.length) {
        let end = Math.min(start + maxChars, paragraph.length);

        if (end < paragraph.length) {
          const window = paragraph.slice(start, end);
          const boundary = Math.max(
            window.lastIndexOf("\n"),
            window.lastIndexOf(". "),
            window.lastIndexOf(" ")
          );
          if (boundary > maxChars * 0.4) {
            end = start + boundary + 1;
          }
        }

        const piece = paragraph.slice(start, end).trim();
        if (piece) chunks.push(piece);
        if (end >= paragraph.length) break;

        start = Math.max(end - overlapChars, start + 1);
      }

      continue;
    }

    if (!current) {
      current = paragraph;
      continue;
    }

    if (current.length + 2 + paragraph.length <= maxChars) {
      current += `\n\n${paragraph}`;
      continue;
    }

    const tail = overlapChars > 0 ? current.slice(-overlapChars) : "";
    flush();

    const candidate = tail ? `${tail}\n\n${paragraph}` : paragraph;
    current = candidate.length <= maxChars ? candidate : paragraph;
  }

  flush();
  return chunks;
};

const embedInBatches = async (chunks: string[]): Promise<number[][]> => {
  const batchSize = 32;
  const vectors: number[][] = [];

  for (let index = 0; index < chunks.length; index += batchSize) {
    const batch = chunks.slice(index, index + batchSize);
    const batchVectors = await openrouter.embedTexts(batch);

    if (batchVectors.length !== batch.length) {
      throw new Error(
        `Embedding count mismatch: expected ${batch.length}, got ${batchVectors.length}`
      );
    }

    for (const vector of batchVectors) {
      vectors.push(vector);
    }
  }

  return vectors;
};

const vectorLiteral = (vector: number[]) => `[${vector.join(",")}]`;

export const ingestKnowledgeBase = async (
  options: IngestOptions = {}
): Promise<IngestResult> => {
  const log = options.log ?? (() => undefined);
  const sources = await collectKnowledgeSources();

  const result: IngestResult = {
    documents: sources.length,
    created: 0,
    updated: 0,
    skipped: 0,
    chunks: 0,
    failures: [],
  };

  log(`Found ${sources.length} knowledge sources.`);

  for (const source of sources) {
    const label = `${source.sourceType}:${source.title}`;

    try {
      const contentHash = hashSource(source);
      const existing = await prisma.knowledgeDocument.findUnique({
        where: {
          sourceType_sourceId: {
            sourceType: source.sourceType,
            sourceId: source.sourceId,
          },
        },
        select: { id: true, contentHash: true },
      });

      if (existing && existing.contentHash === contentHash) {
        result.skipped += 1;
        log(`Skipped ${label} (unchanged).`);
        continue;
      }

      const chunks = chunkText(
        source.text,
        config.asta_chunk_max_chars,
        config.asta_chunk_overlap_chars
      );

      if (chunks.length === 0) {
        result.skipped += 1;
        log(`Skipped ${label} (no content).`);
        continue;
      }

      const embeddings = await embedInBatches(chunks);

      await prisma.$transaction(async (tx) => {
        if (existing) {
          await tx.knowledgeDocument.delete({ where: { id: existing.id } });
        }

        const document = await tx.knowledgeDocument.create({
          data: {
            sourceType: source.sourceType,
            sourceId: source.sourceId,
            title: source.title,
            slug: source.slug,
            url: source.url,
            contentHash,
            metadata: source.metadata as Prisma.InputJsonValue,
          },
        });

        for (let index = 0; index < chunks.length; index += 1) {
          const content = chunks[index]!;
          const embedding = embeddings[index]!;

          const chunk = await tx.knowledgeChunk.create({
            data: {
              documentId: document.id,
              chunkIndex: index,
              content,
              tokenCount: Math.ceil(content.length / 4),
            },
            select: { id: true },
          });

          await tx.$executeRawUnsafe(
            `UPDATE "asta_knowledge_chunks" SET "embedding" = $1::vector WHERE "id" = $2`,
            vectorLiteral(embedding),
            chunk.id
          );
        }
      });

      if (existing) {
        result.updated += 1;
        log(`Updated ${label} (${chunks.length} chunks).`);
      } else {
        result.created += 1;
        log(`Indexed ${label} (${chunks.length} chunks).`);
      }

      result.chunks += chunks.length;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      result.failures.push({
        sourceType: source.sourceType,
        sourceId: source.sourceId,
        error: message,
      });
      log(`Failed ${label}: ${message}`);
    }
  }

  return result;
};
