import {it,expect} from "vitest";
import {createDatabase} from "@backend/db/connection";
import {initializeSchema} from "@backend/db/initialize";
import {seedDatabase} from "@backend/db/seed";
import {mutateStudyPlanOrRecommendAction} from "@ai-services/tools/mutate-study-plan-or-recommend-action";
import {executeConfirmedAction} from "@backend/services/action-service";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
it("canonicalizes the failed display-name payload and validates before emission",async()=>{
 const folder=mkdtempSync(join(tmpdir(),"bhai-payload-"));const c=createDatabase(join(folder,"test.db"));
 try{initializeSchema(c.sqlite);await seedDatabase(c.db);const ctx={activeStudentId:"rohan",db:c.db};
 const action={type:"SCHEDULE_REVISION",subjectId:"Operating Systems",title:"Deadlocks & Banker's Algorithm Intensive",description:"Review deadlocks and solve problems",scheduledDate:"2099-12-12",durationMinutes:180,priority:"high",idempotencyKey:"live-payload-regression"};
 const card=await mutateStudyPlanOrRecommendAction({studentId:"rohan",action},ctx);expect(card.action).toMatchObject({subjectId:"rohan-os",durationMinutes:180});
 expect(await executeConfirmedAction("rohan",card.action,c.db)).toMatchObject({created:true});expect(await executeConfirmedAction("rohan",card.action,c.db)).toMatchObject({created:false});
 expect((await mutateStudyPlanOrRecommendAction({studentId:"rohan",action:{...action,subjectId:"rohan-os"}},ctx)).action).toMatchObject({subjectId:"rohan-os"});
 for(const subjectId of ["Unknown subject","ananya-ml"])await expect(mutateStudyPlanOrRecommendAction({studentId:"rohan",action:{...action,subjectId}},ctx)).rejects.toThrow("belong");
 await expect(mutateStudyPlanOrRecommendAction({studentId:"rohan",action:{...action,scheduledDate:"invalid"}},ctx)).rejects.toThrow();
 await expect(mutateStudyPlanOrRecommendAction({studentId:"rohan",action:{...action,scheduledDate:"2000-01-01"}},ctx)).rejects.toThrow("future date");
 }finally{c.sqlite.close();rmSync(folder,{recursive:true,force:true});}
});
