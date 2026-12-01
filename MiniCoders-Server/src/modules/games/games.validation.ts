import { z } from "zod";

const codeSchema = z
  .string()
  .min(1, "Code is required")
  .max(20_000, "Code is too long");

const playLevelSchema = z.object({
  code: codeSchema,
  transcript: z.unknown().optional(),
});

export const GameValidation = {
  playLevelSchema,
  compileLevelSchema: z.object({ code: codeSchema }),
};
