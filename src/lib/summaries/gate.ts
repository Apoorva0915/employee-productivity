import { z } from "zod";

export const summariesQuerySchema = z.object({
  subjectUserId: z.string().min(1, "subjectUserId must be non-empty").optional(),
});
