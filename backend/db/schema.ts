import { relations } from "drizzle-orm";
import { integer, real, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const students = sqliteTable("students", {
  id: text("id").primaryKey(), name: text("name").notNull(), semester: integer("semester").notNull(),
  university: text("university").notNull(), branch: text("branch").notNull(), persona: text("persona").notNull(),
  studyStreak: integer("study_streak").notNull().default(0), dailyTargetHours: real("daily_target_hours").notNull(),
  actualReadingHours: real("actual_reading_hours").notNull(),
});

export const subjects = sqliteTable("subjects", {
  id: text("id").primaryKey(), studentId: text("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  name: text("name").notNull(), code: text("code").notNull(), semester: integer("semester").notNull(),
  isAtkt: integer("is_atkt", { mode: "boolean" }).notNull().default(false), examDate: text("exam_date"),
}, (t) => [uniqueIndex("subject_student_code_idx").on(t.studentId, t.code)]);

export const materialProgress = sqliteTable("material_progress", {
  id: text("id").primaryKey(), subjectId: text("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
  type: text("type", { enum: ["BH_NOTES", "PYQ", "VIVA_IMP", "QBANK"] }).notNull(),
  totalUnits: integer("total_units").notNull(), completedUnits: integer("completed_units").notNull().default(0),
  unitLabel: text("unit_label").notNull(),
}, (t) => [uniqueIndex("material_subject_type_idx").on(t.subjectId, t.type)]);

export const modulePerformance = sqliteTable("module_performance", {
  id: text("id").primaryKey(), subjectId: text("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
  moduleNumber: integer("module_number").notNull(), moduleName: text("module_name").notNull(),
  quizScore: real("quiz_score"), quizMaxScore: real("quiz_max_score"), labScore: real("lab_score"), labMaxScore: real("lab_max_score"),
  lastAssessmentDate: text("last_assessment_date"),
}, (t) => [uniqueIndex("module_subject_number_idx").on(t.subjectId, t.moduleNumber)]);

export const artifacts = sqliteTable("artifacts", {
  id: text("id").primaryKey(), studentId: text("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  subjectId: text("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
  moduleNumber: integer("module_number"),
  type: text("type", { enum: ["PLUTO_NOTE", "KABIR_QBANK", "KABIR_PYQ", "KABIR_VIVA", "KABIR_FORMULA", "LILIC_DOUBT"] }).notNull(),
  title: text("title").notNull(), content: text("content").notNull(), createdAt: text("created_at").notNull(),
});

export const studyPlanTasks = sqliteTable("study_plan_tasks", {
  id: text("id").primaryKey(), studentId: text("student_id").notNull().references(() => students.id, { onDelete: "cascade" }),
  subjectId: text("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }), title: text("title").notNull(),
  description: text("description").notNull(), scheduledDate: text("scheduled_date").notNull(), durationMinutes: integer("duration_minutes").notNull(),
  priority: text("priority", { enum: ["low", "medium", "high", "critical"] }).notNull(),
  isCompleted: integer("is_completed", { mode: "boolean" }).notNull().default(false), createdAt: text("created_at").notNull(),
  source: text("source", { enum: ["seed", "manual", "bhai"] }).notNull(),
  idempotencyKey: text("idempotency_key").unique(),
});

export const studentRelations = relations(students, ({ many }) => ({ subjects: many(subjects), artifacts: many(artifacts), tasks: many(studyPlanTasks) }));
export const subjectRelations = relations(subjects, ({ one, many }) => ({
  student: one(students, { fields: [subjects.studentId], references: [students.id] }),
  materials: many(materialProgress), modules: many(modulePerformance), artifacts: many(artifacts), tasks: many(studyPlanTasks),
}));

export type Student = typeof students.$inferSelect;
export type Subject = typeof subjects.$inferSelect;
export type MaterialProgress = typeof materialProgress.$inferSelect;
export type ModulePerformance = typeof modulePerformance.$inferSelect;
export type Artifact = typeof artifacts.$inferSelect;
export type StudyPlanTask = typeof studyPlanTasks.$inferSelect;
