import { z } from "zod";

const chatSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Please type a question for ASTA")
    .max(4000, "Questions must be 4000 characters or fewer"),
  conversationId: z.string().uuid("Invalid conversation id").optional(),
  mode: z.enum(["chat", "hint", "explain", "practice"]).optional(),
});

const createConversationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title cannot be empty")
    .max(100, "Title must be 100 characters or fewer")
    .optional(),
});

export const astaValidation = {
  chatSchema,
  createConversationSchema,
};
