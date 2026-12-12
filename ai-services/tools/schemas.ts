import { z } from "zod";

export const scopedStudentInputSchema = z.object({ studentId: z.string().min(1), subject: z.string().min(1).optional() });
export const progressOutputSchema = z.object({ studentId:z.string(), reading:z.object({actualHours:z.number(),targetHours:z.number(),studyStreak:z.number().int()}), subjects:z.array(z.object({id:z.string(),name:z.string(),code:z.string(),examDate:z.string().nullable(),materials:z.array(z.object({type:z.string(),completed:z.number().int(),total:z.number().int(),remaining:z.number().int(),unit:z.string(),percentage:z.number().int()}))})) });
export const weakTopicsOutputSchema = z.object({ studentId:z.string(), weakSubjects:z.array(z.object({subjectId:z.string(),subjectName:z.string(),averagePerformance:z.number()})), weakModules:z.array(z.object({subjectId:z.string(),subjectName:z.string(),moduleNumber:z.number().int(),moduleName:z.string(),quiz:z.object({score:z.number().nullable(),max:z.number().nullable()}),lab:z.object({score:z.number().nullable(),max:z.number().nullable()}),performancePercentage:z.number().nullable()})) });
export const artifactsOutputSchema = z.object({ studentId:z.string(), artifacts:z.array(z.object({id:z.string(),subjectId:z.string(),moduleNumber:z.number().int().nullable(),type:z.string(),title:z.string(),createdAt:z.string(),summary:z.string()})) });
export const studyPlanInputSchema = z.object({studentId:z.string().min(1),range:z.enum(["today","3days","week"])});
export const studyPlanOutputSchema = z.object({studentId:z.string(),range:z.enum(["today","3days","week"]),availableStudyMinutes:z.number().int(),scheduledMinutes:z.number().int(),overdue:z.array(z.any()),upcoming:z.array(z.any()),exams:z.array(z.object({subjectId:z.string(),subjectName:z.string(),examDate:z.string()}))});

export const actionSchema = z.discriminatedUnion("type", [
 z.object({type:z.literal("SCHEDULE_REVISION"),subjectId:z.string(),title:z.string().min(3),description:z.string().min(3),scheduledDate:z.string(),durationMinutes:z.number().int().min(5).max(720),priority:z.enum(["low","medium","high","critical"]),idempotencyKey:z.string().min(8)}),
 z.object({type:z.literal("OPEN_PLUTO_NOTE"),artifactId:z.string()}),
 z.object({type:z.literal("OPEN_KABIR_PACK"),artifactId:z.string()}),
 z.object({type:z.literal("START_QUIZ"),subjectId:z.string(),moduleNumber:z.number().int().optional(),artifactId:z.string().optional()}),
 z.object({type:z.literal("ASK_UZI_RULE"),university:z.string(),topic:z.string()}),
]);
export const actionToolInputSchema=z.object({studentId:z.string(),action:actionSchema});
export const actionCardOutputSchema=z.object({studentId:z.string(),requiresConfirmation:z.boolean(),action:actionSchema,label:z.string(),description:z.string()});
export type AgentAction=z.infer<typeof actionSchema>;
