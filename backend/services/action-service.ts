import { and,eq } from "drizzle-orm";
import { artifacts,subjects } from "@backend/db/schema";
import { getDatabase,type BhaiDb } from "@backend/db/connection";
import { createIdempotentStudyPlanTask,getStudyPlanTasks,getStudent } from "@backend/services/student-service";
import { actionSchema,type AgentAction } from "@ai-services/tools/schemas";
import { handleUzi } from "@ai-services/specialists/uzi";
const selectDb=(db?:BhaiDb)=>db??getDatabase().db;
export async function executeConfirmedAction(studentId:string,raw:unknown,db?:BhaiDb){await getStudent(studentId,db);const action=actionSchema.parse(raw) as AgentAction;const database=selectDb(db);
 if(action.type==="SCHEDULE_REVISION"){const result=await createIdempotentStudyPlanTask({studentId,subjectId:action.subjectId,title:action.title,description:action.description,scheduledDate:action.scheduledDate,durationMinutes:action.durationMinutes,priority:action.priority,source:"bhai"},action.idempotencyKey,db);return {kind:"study-plan",...result,tasks:await getStudyPlanTasks(studentId,db)};}
 if(action.type==="OPEN_PLUTO_NOTE"||action.type==="OPEN_KABIR_PACK"){const allowed=action.type==="OPEN_PLUTO_NOTE"?["PLUTO_NOTE"]:["KABIR_QBANK","KABIR_PYQ","KABIR_VIVA","KABIR_FORMULA"];const [item]=await database.select().from(artifacts).where(and(eq(artifacts.id,action.artifactId),eq(artifacts.studentId,studentId)));if(!item||!allowed.includes(item.type))throw new Error("Artifact does not belong to the active student or has the wrong type.");return {kind:"artifact",artifact:item};}
 if(action.type==="START_QUIZ"){const [subject]=await database.select().from(subjects).where(and(eq(subjects.id,action.subjectId),eq(subjects.studentId,studentId)));if(!subject)throw new Error("Subject does not belong to the active student.");const rows=await database.select().from(artifacts).where(and(eq(artifacts.studentId,studentId),eq(artifacts.subjectId,subject.id)));const pack=rows.find(a=>a.type==="KABIR_QBANK"||a.type==="KABIR_PYQ");return {kind:"quiz",subject:{id:subject.id,name:subject.name},sourceArtifact:pack??null,instructions:pack?.content??"No saved question pack is available; ask Kabir to create model-generated practice questions."};}
 return {kind:"uzi",result:handleUzi({university:action.university,topic:action.topic})};}
