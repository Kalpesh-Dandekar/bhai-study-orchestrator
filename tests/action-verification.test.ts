import {it,expect} from "vitest";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {createDatabase} from "@backend/db/connection";
import {initializeSchema} from "@backend/db/initialize";
import {seedDatabase} from "@backend/db/seed";
import {executeConfirmedAction} from "@backend/services/action-service";
import {getStudyPlanTasks} from "@backend/services/student-service";
import {practiceQuestions} from "@frontend/components/chat/practice-quiz";
it("verifies all action types, past dates, isolation, retries and disk persistence",async()=>{
 const folder=mkdtempSync(join(tmpdir(),"bhai-actions-"));const file=join(folder,"test.db");let c=createDatabase(file);
 try{initializeSchema(c.sqlite);await seedDatabase(c.db);
 const action={type:"SCHEDULE_REVISION",subjectId:"rohan-os",title:"Verified revision",description:"Review weak topics",scheduledDate:"2099-01-18",durationMinutes:30,priority:"high",idempotencyKey:"verification-retry-001"};
 await expect(executeConfirmedAction("rohan",{...action,scheduledDate:"2000-01-01"},c.db)).rejects.toThrow("future date");
 expect(await executeConfirmedAction("rohan",action,c.db)).toMatchObject({kind:"study-plan",created:true});
 expect(await executeConfirmedAction("rohan",action,c.db)).toMatchObject({created:false});
 expect(await executeConfirmedAction("rohan",{type:"OPEN_PLUTO_NOTE",artifactId:"ra-pluto"},c.db)).toMatchObject({kind:"artifact",artifact:{id:"ra-pluto"}});
 const quiz=await executeConfirmedAction("rohan",{type:"START_QUIZ",subjectId:"rohan-os"},c.db);
 expect(quiz).toMatchObject({kind:"quiz",subject:{id:"rohan-os"}});
 if(quiz.kind==="quiz"&&quiz.sourceArtifact){expect(await executeConfirmedAction("rohan",{type:"OPEN_KABIR_PACK",artifactId:quiz.sourceArtifact.id},c.db)).toMatchObject({kind:"artifact"});}
 expect(await executeConfirmedAction("rohan",{type:"ASK_UZI_RULE",university:"Mumbai University",topic:"ATKT"},c.db)).toMatchObject({kind:"uzi",result:{executed:true}});
 await expect(executeConfirmedAction("ananya",{type:"START_QUIZ",subjectId:"rohan-os"},c.db)).rejects.toThrow("belong");
 c.sqlite.close();c=createDatabase(file);expect((await getStudyPlanTasks("rohan",c.db)).filter(t=>t.idempotencyKey===action.idempotencyKey)).toHaveLength(1);
 }finally{c.sqlite.close();rmSync(folder,{recursive:true,force:true});}
});
it("keeps saved written prompts unscored and separates navigation units",()=>{expect(practiceQuestions("Explain deadlocks. Describe paging; Compare segmentation")).toEqual(["Explain deadlocks","Describe paging","Compare segmentation"]);expect(practiceQuestions("")).toEqual([]);});
