import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");
const clientLessonsPath = path.resolve(
  repoRoot,
  "..",
  "MiniCoders-Client",
  "lib",
  "learn",
  "python-lessons.ts"
);
const outputPath = path.resolve(
  repoRoot,
  "prisma",
  "content",
  "python-lessons.json"
);

const source = fs.readFileSync(clientLessonsPath, "utf8");
const start = source.indexOf("export const pythonLessons");
const end = source.indexOf("export const lessonModules");

if (start === -1 || end === -1 || end <= start) {
  throw new Error(
    "Could not locate the pythonLessons array in the client lesson file"
  );
}

let body = source.slice(start, end).trim();
body = body.replace(
  /export const pythonLessons\s*:\s*Lesson\[\]\s*=/,
  "const pythonLessons ="
);
body = body.replace(/^\s*icon:\s*[A-Za-z0-9_]+,\s*$/gm, "");

if (body.includes("icon:")) {
  throw new Error("Some lesson icon references were not stripped");
}

const lessons = new Function(`${body}\nreturn pythonLessons;`)();

if (!Array.isArray(lessons) || lessons.length === 0) {
  throw new Error("Lesson snapshot was empty");
}

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(lessons, null, 2)}\n`, "utf8");

console.log(
  `Wrote ${lessons.length} lessons to ${path.relative(repoRoot, outputPath)}`
);
