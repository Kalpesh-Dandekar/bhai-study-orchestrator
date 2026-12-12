import {it,expect} from "vitest";
import {runBhaiTurn} from "@ai-services/agent/orchestrator";
import {fallbackDemoProvider} from "@ai-services/providers/fallback-demo";
import {createDatabase} from "@backend/db/connection";
import {initializeSchema} from "@backend/db/initialize";
import {seedDatabase} from "@backend/db/seed";
import {listStudents,getStudyPlanTasks} from "@backend/services/student-service";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
it("initializes and seeds a fresh isolated database repeatably",async()=>{
 const folder=mkdtempSync(join(tmpdir(),"bhai-fresh-"));const c=createDatabase(join(folder,"fresh.db"));
 try{initializeSchema(c.sqlite);await seedDatabase(c.db);const before=await getStudyPlanTasks("rohan",c.db);initializeSchema(c.sqlite);await seedDatabase(c.db);expect(await listStudents(c.db)).toHaveLength(3);expect(await getStudyPlanTasks("rohan",c.db)).toEqual(before);}finally{c.sqlite.close();rmSync(folder,{recursive:true,force:true});}
});
it("runs the actual fallback path with explicitly simulated output and no invented usage",async()=>{
 const events=[];for await(const e of runBhaiTurn({studentId:"rohan",messages:[{role:"user",content:"Demo"}],provider:fallbackDemoProvider,simulatePrimaryFailure:true}))events.push(e);
 expect(events.find(e=>e.type==="text")).toMatchObject({text:expect.stringContaining("SIMULATED")});
 expect(events.find(e=>e.type==="trace")?.trace).toMatchObject({fallbackTriggered:true,modelRequests:2,tokenUsage:null,estimatedCostUsd:null,providerAttempts:[{success:false},{success:true}]});
});
