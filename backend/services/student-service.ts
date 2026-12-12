import { and, asc, desc, eq, inArray } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import type { BhaiDb } from "@backend/db/connection";
import { getDatabase } from "@backend/db/connection";
import { artifacts, materialProgress, modulePerformance, students, studyPlanTasks, subjects } from "@backend/db/schema";
import { studentIdSchema, subjectIdSchema, taskInputSchema, type TaskInput } from "@backend/schemas/study";

const selectDb = (db?: BhaiDb) => db ?? getDatabase().db;
export class NotFoundError extends Error {}
export class AccessError extends Error {}

export const completion = (completed: number, total: number) => ({
  completedUnits: completed, totalUnits: total, remainingUnits: Math.max(0, total - completed),
  completionPercentage: total === 0 ? 0 : Math.round((completed / total) * 100),
});

export function normalizedPerformance(row: typeof modulePerformance.$inferSelect) {
  let earned = 0, possible = 0;
  if (row.quizScore != null && row.quizMaxScore) { earned += row.quizScore; possible += row.quizMaxScore; }
  if (row.labScore != null && row.labMaxScore) { earned += row.labScore; possible += row.labMaxScore; }
  return possible ? Math.round((earned / possible) * 100) : null;
}

export async function listStudents(db?: BhaiDb) { return selectDb(db).select().from(students).orderBy(asc(students.name)); }
export async function getStudent(studentId: string, db?: BhaiDb) {
  const id = studentIdSchema.parse(studentId); const [student] = await selectDb(db).select().from(students).where(eq(students.id, id));
  if (!student) throw new NotFoundError(`Student '${id}' was not found.`); return student;
}
export async function getStudentSubjects(studentId: string, db?: BhaiDb) { await getStudent(studentId, db); return selectDb(db).select().from(subjects).where(eq(subjects.studentId, studentId)).orderBy(asc(subjects.examDate)); }
async function ownedSubject(studentId: string, subjectId: string, db?: BhaiDb) {
  studentIdSchema.parse(studentId); subjectIdSchema.parse(subjectId);
  const [subject] = await selectDb(db).select().from(subjects).where(and(eq(subjects.id, subjectId), eq(subjects.studentId, studentId)));
  if (!subject) throw new AccessError("Subject does not belong to this student or does not exist."); return subject;
}
export async function getMaterialProgress(studentId: string, subjectId?: string, db?: BhaiDb) {
  const subjectRows = subjectId ? [await ownedSubject(studentId, subjectId, db)] : await getStudentSubjects(studentId, db);
  if (!subjectRows.length) return []; const rows = await selectDb(db).select().from(materialProgress).where(inArray(materialProgress.subjectId, subjectRows.map(s => s.id)));
  return rows.map(row => ({ ...row, ...completion(row.completedUnits, row.totalUnits) }));
}
export async function getModulePerformance(studentId: string, subjectId?: string, db?: BhaiDb) {
  const subjectRows = subjectId ? [await ownedSubject(studentId, subjectId, db)] : await getStudentSubjects(studentId, db);
  if (!subjectRows.length) return []; const subjectMap = new Map(subjectRows.map(s => [s.id, s]));
  const rows = await selectDb(db).select().from(modulePerformance).where(inArray(modulePerformance.subjectId, subjectRows.map(s => s.id)));
  return rows.map(row => ({ ...row, subjectName: subjectMap.get(row.subjectId)!.name, performancePercentage: normalizedPerformance(row) })).sort((a,b) => (a.performancePercentage ?? 101) - (b.performancePercentage ?? 101));
}
export async function getArtifacts(studentId: string, subjectId?: string, db?: BhaiDb) {
  await getStudent(studentId, db); if (subjectId) await ownedSubject(studentId, subjectId, db);
  return selectDb(db).select().from(artifacts).where(subjectId ? and(eq(artifacts.studentId, studentId), eq(artifacts.subjectId, subjectId)) : eq(artifacts.studentId, studentId)).orderBy(desc(artifacts.createdAt));
}
export async function getStudyPlanTasks(studentId: string, db?: BhaiDb) { await getStudent(studentId, db); return selectDb(db).select().from(studyPlanTasks).where(eq(studyPlanTasks.studentId, studentId)).orderBy(asc(studyPlanTasks.scheduledDate)); }
export async function createStudyPlanTask(input: TaskInput, db?: BhaiDb) {
  const value = taskInputSchema.parse(input); await ownedSubject(value.studentId, value.subjectId, db);
  const task = { ...value, id: randomUUID(), isCompleted: false, createdAt: new Date().toISOString() };
  await selectDb(db).insert(studyPlanTasks).values(task); return task;
}
export async function updateTaskCompletion(studentId: string, taskId: string, isCompleted: boolean, db?: BhaiDb) {
  await getStudent(studentId, db); const [existing] = await selectDb(db).select().from(studyPlanTasks).where(and(eq(studyPlanTasks.id, taskId), eq(studyPlanTasks.studentId, studentId)));
  if (!existing) throw new NotFoundError("Task was not found for this student.");
  const [updated] = await selectDb(db).update(studyPlanTasks).set({ isCompleted }).where(eq(studyPlanTasks.id, taskId)).returning(); return updated;
}

export async function createIdempotentStudyPlanTask(input: TaskInput, idempotencyKey: string, db?: BhaiDb) {
  const value = taskInputSchema.parse(input); await ownedSubject(value.studentId, value.subjectId, db);
  const database = selectDb(db);
  const [existing] = await database.select().from(studyPlanTasks).where(and(eq(studyPlanTasks.studentId, value.studentId), eq(studyPlanTasks.idempotencyKey, idempotencyKey)));
  if (existing) return { task: existing, created: false };
  const task = { ...value, id: randomUUID(), isCompleted: false, createdAt: new Date().toISOString(), idempotencyKey };
  try { await database.insert(studyPlanTasks).values(task); return { task, created: true }; }
  catch (error) {
    const [raced] = await database.select().from(studyPlanTasks).where(eq(studyPlanTasks.idempotencyKey, idempotencyKey));
    if (raced) return { task: raced, created: false }; throw error;
  }
}
export async function getStudentSnapshot(studentId: string, db?: BhaiDb) {
  const [student, subjectRows, materials, modules, savedArtifacts, tasks] = await Promise.all([getStudent(studentId, db), getStudentSubjects(studentId, db), getMaterialProgress(studentId, undefined, db), getModulePerformance(studentId, undefined, db), getArtifacts(studentId, undefined, db), getStudyPlanTasks(studentId, db)]);
  const today = new Date().toISOString().slice(0, 10);
  return { student, subjects: subjectRows.map(subject => ({ ...subject, materials: materials.filter(m => m.subjectId === subject.id), modules: modules.filter(m => m.subjectId === subject.id) })), weakModules: modules.filter(m => m.performancePercentage != null && m.performancePercentage < 60), artifacts: savedArtifacts, tasks: { all: tasks, overdue: tasks.filter(t => !t.isCompleted && t.scheduledDate < today), upcoming: tasks.filter(t => !t.isCompleted && t.scheduledDate >= today), completed: tasks.filter(t => t.isCompleted) } };
}
