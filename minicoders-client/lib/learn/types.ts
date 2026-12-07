import type { LucideIcon } from "lucide-react";

/** A course is split into modules (chapters) of short lessons. */
export type LessonModule = string;

export type LessonBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | {
      type: "code";
      code: string;
      caption?: string;
      output?: string;
      /** Language badge for the code card. Defaults to the track language. */
      language?: string;
    }
  | {
      type: "note";
      title: string;
      text: string;
      tone?: "tip" | "warning" | "info";
    }
  | { type: "table"; headers: string[]; rows: string[][] };

export type Lesson = {
  slug: string;
  order: number;
  module: LessonModule;
  title: string;
  summary: string;
  description: string;
  readTime: string;
  icon: LucideIcon;
  objectives: string[];
  blocks: LessonBlock[];
  keyPoints: string[];
  practice: string;
};

export type TrackId = "python" | "javascript" | "c" | "java";

/** A learning track: one programming language with its full lesson list. */
export type Track = {
  id: TrackId;
  /** Display name, e.g. "Python". */
  name: string;
  /** Shorter label used in badges and breadcrumbs. */
  shortName: string;
  tagline: string;
  description: string;
  level: string;
  icon: LucideIcon;
  /** File name shown in code-card headers, e.g. "first_program.py". */
  fileName: string;
  highlights: string[];
  modules: LessonModule[];
  lessons: Lesson[];
};
