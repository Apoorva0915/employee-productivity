import { z } from "zod";

export const remindersQuerySchema = z.object({
  subjectUserId: z.string().min(1, "subjectUserId must be non-empty").optional(),
});