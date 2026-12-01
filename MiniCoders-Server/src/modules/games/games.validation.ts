import { z } from "zod";

const playLevelSchema = z.object({
  code: z
    .string()
    .min(1, "Code is required")
    .max(20_000, "Code is too long"),
});

export const GameValidation = {
  playLevelSchema,
};
