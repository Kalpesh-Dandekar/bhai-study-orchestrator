import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createDatabase, type BhaiDb } from "@backend/db/connection";
import { initializeSchema } from "@backend/db/initialize";
import { seedDatabase } from "@backend/db/seed";
import { createStudyPlanTask, getArtifacts, getMaterialProgress, getModulePerformance, getStudent, getStudentSnapshot, getStudentSubjects, getStudyPlanTasks, listStudents, NotFoundError } from "@backend/services/student-service";

describe("Bhai data foundation", () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "bhai-test-")); const file = path.join(folder, "test.db"); let db: BhaiDb; let close: () => void;
  beforeAll(async () => { const c=createDatabase(file); db=c.db; close=()=>c.sqlite.close(); initializeSchema(c.sqlite); await seedDatabase(db,new Date("2026-01-15T12:00:00Z")); });
  afterAll(()=>{ close(); fs.rmSync(folder,{recursive:true,force:true}); });
  it("initializes and seeds exactly three personas",async()=>expect((await listStudents(db)).map(s=>s.id).sort()).toEqual(["aarav","ananya","rohan"]));
  it("has mathematically consistent Rohan OS requirements",async()=>{const snap=await getStudentSnapshot("rohan",db);const os=snap.subjects.find(s=>s.id==="rohan-os")!;const notes=os.materials.find(m=>m.type==="BH_NOTES")!;const pyq=os.materials.find(m=>m.type==="PYQ")!;expect(os.isAtkt).toBe(true);expect(notes).toMatchObject({totalUnits:31,completedUnits:13,remainingUnits:18,completionPercentage:42});expect(pyq).toMatchObject({totalUnits:3,completedUnits:0});});
  it("calculates material completion",async()=>expect((await getMaterialProgress("rohan","rohan-dbms",db))[0].remainingUnits).toBe(10));
  it("ranks weak modules across subjects",async()=>{const rows=await getModulePerformance("rohan",undefined,db);expect(rows[0]).toMatchObject({moduleName:"Deadlocks",performancePercentage:30});expect(rows[1]).toMatchObject({moduleName:"Memory Management",performancePercentage:45});});
  it("filters by owned subject",async()=>expect((await getMaterialProgress("rohan","rohan-os",db)).every(x=>x.subjectId==="rohan-os")).toBe(true));
  it("retrieves meaningful artifacts",async()=>{const rows=await getArtifacts("rohan","rohan-os",db);expect(rows.length).toBe(3);expect(rows[0].content.length).toBeGreaterThan(40);});
  it("inserts a persisted study task",async()=>{const task=await createStudyPlanTask({studentId:"rohan",subjectId:"rohan-os",title:"Test plan task",description:"A durable test task",scheduledDate:"2026-01-20",durationMinutes:30,priority:"high",source:"manual"},db);expect((await getStudyPlanTasks("rohan",db)).some(t=>t.id===task.id)).toBe(true);});
  it("persists across reconnection",async()=>{close();const c=createDatabase(file);db=c.db;close=()=>c.sqlite.close();expect((await getStudyPlanTasks("rohan",db)).some(t=>t.title==="Test plan task")).toBe(true);});
  it("isolates persona data",async()=>{expect((await getStudentSubjects("ananya",db)).every(s=>s.studentId==="ananya")).toBe(true);await expect(getMaterialProgress("ananya","rohan-os",db)).rejects.toThrow();});
  it("handles invalid and missing students safely",async()=>{await expect(getStudent("missing",db)).rejects.toBeInstanceOf(NotFoundError);await expect(getStudent("INVALID!",db)).rejects.toThrow();});
  it("is idempotent without erasing user tasks",async()=>{const before=(await getStudyPlanTasks("rohan",db)).length;await seedDatabase(db,new Date("2026-01-15T12:00:00Z"));expect((await getStudyPlanTasks("rohan",db)).length).toBe(before);});
});
