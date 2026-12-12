import { z } from "zod";

export const studentIdSchema = z.string().trim().min(1).max(64).regex(/^[a-z0-9-]+$/);
export const subjectIdSchema = z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/);
export const taskInputSchema = z.object({
  studentId: studentIdSchema, subjectId: subjectIdSchema, title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(3).max(500), scheduledDate: z.iso.date(), durationMinutes: z.number().int().min(5).max(720),
  priority: z.enum(["low", "medium", "high", "critical"]), source: z.enum(["manual", "bhai"]).default("manual"),
});

export const taskCompletionSchema = z.object({ isCompleted: z.boolean() });
export type TaskInput = z.infer<typeof taskInputSchema>;
