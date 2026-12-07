import { Braces, Coffee, FileCode2, Terminal } from "lucide-react";

import { cLessons, cModules } from "./c-lessons";
import { javaLessons, javaModules } from "./java-lessons";
import { javascriptLessons, javascriptModules } from "./javascript-lessons";
import { lessonModules as pythonModules, pythonLessons } from "./python-lessons";
import type { Lesson, LessonModule, Track, TrackId } from "./types";

export type { Lesson, LessonBlock, LessonModule, Track, TrackId } from "./types";

/**
 * Every learning track offered on /learn. Add a new course by importing its
 * lessons here — the hub page, lesson pages and sidebar all read from this list.
 */
export const tracks: Track[] = [
  {
    id: "python",
    name: "Python",
    shortName: "Python",
    tagline: "The friendliest first language",
    description:
      "Short, clear lessons that start with your very first print statement and finish with lists, tuples, dictionaries, and sets.",
    level: "Beginner friendly",
    icon: Terminal,
    fileName: "first_program.py",
    highlights: ["No setup needed", "Readable syntax", "Great for beginners"],
    modules: pythonModules,
    lessons: pythonLessons,
  },
  {
    id: "javascript",
    name: "JavaScript",
    shortName: "JavaScript",
    tagline: "The language of the web",
    description:
      "Make pages come alive: variables, types, conditions, loops, arrays and objects, all in the language every browser understands.",
    level: "Beginner friendly",
    icon: Braces,
    fileName: "hello.js",
    highlights: ["Runs in the browser", "Builds real websites", "Instant feedback"],
    modules: javascriptModules,
    lessons: javascriptLessons,
  },
  {
    id: "c",
    name: "C",
    shortName: "C",
    tagline: "Close to the machine",
    description:
      "Learn how computers really work: compiled programs, typed variables, pointers-free basics, loops, arrays and strings.",
    level: "Beginner to intermediate",
    icon: FileCode2,
    fileName: "hello.c",
    highlights: ["Compiled language", "Very fast", "Used in operating systems"],
    modules: cModules,
    lessons: cLessons,
  },
  {
    id: "java",
    name: "Java",
    shortName: "Java",
    tagline: "One language, every platform",
    description:
      "Classes, typed variables, String methods, conditions, loops, arrays and ArrayList — the solid base behind Android apps and big servers.",
    level: "Beginner to intermediate",
    icon: Coffee,
    fileName: "Hello.java",
    highlights: ["Runs on the JVM", "Powers Android apps", "Strong typing"],
    modules: javaModules,
    lessons: javaLessons,
  },
];

/** Every lesson across every track, in display order. */
export const allLessons: Lesson[] = tracks.flatMap((track) => track.lessons);

export function getTrackById(id: TrackId) {
  return tracks.find((track) => track.id === id) ?? null;
}

/** The track that owns a lesson slug. */
export function getTrackForLesson(slug: string) {
  return (
    tracks.find((track) => track.lessons.some((lesson) => lesson.slug === slug)) ??
    null
  );
}

export function getLessonBySlug(slug: string) {
  return allLessons.find((lesson) => lesson.slug === slug) ?? null;
}

/** The lesson plus the course it belongs to, or null when the slug is unknown. */
export function getLessonContext(slug: string) {
  const track = getTrackForLesson(slug);

  if (!track) return null;

  const lesson = track.lessons.find((item) => item.slug === slug);

  return lesson ? { lesson, track } : null;
}

/** Previous and next lesson inside the same track. */
export function getLessonNeighbors(slug: string) {
  const track = getTrackForLesson(slug);
  const lessons = track?.lessons ?? allLessons;
  const index = lessons.findIndex((lesson) => lesson.slug === slug);

  return {
    previous: index > 0 ? lessons[index - 1] : null,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null,
  };
}

export function lessonsInModule(track: Track, module: LessonModule) {
  return track.lessons.filter((lesson) => lesson.module === module);
}
