import { enforceActiveStudent,resolveSubject,type ToolContext } from "./context";
import { actionCardOutputSchema,actionToolInputSchema } from "./schemas";
import {taskInputSchema} from "@backend/schemas/study";
import {getArtifacts} from "@backend/services/student-service";
export async function mutateStudyPlanOrRecommendAction(raw:unknown,ctx:ToolContext){
 const input=actionToolInputSchema.parse(raw);enforceActiveStudent(input.studentId,ctx.activeStudentId);
 let subjectName:string|undefined;
 if("subjectId" in input.action){const subject=await resolveSubject(input.studentId,input.action.subjectId,ctx.db);if(!subject)throw new Error("Choose a subject owned by the active student.");input.action.subjectId=subject.id;subjectName=subject.name;}
 if(input.action.type==="SCHEDULE_REVISION"){
 taskInputSchema.parse({...input.action,studentId:input.studentId,source:"bhai"});
 const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 if(input.action.scheduledDate<today)throw new Error("Choose today or a future date for revision (Asia/Kolkata).");
 }
 const labels={SCHEDULE_REVISION:"Schedule revision",OPEN_PLUTO_NOTE:"Open Pluto note",OPEN_KABIR_PACK:"Open Kabir pack",START_QUIZ:"Start practice quiz",ASK_UZI_RULE:"Ask Uzi about rules"} as const;
 let label:string=labels[input.action.type];
 if(input.action.type==="OPEN_PLUTO_NOTE"||input.action.type==="OPEN_KABIR_PACK"){const action=input.action;const artifact=(await getArtifacts(input.studentId,undefined,ctx.db)).find(a=>a.id===action.artifactId);if(!artifact||!(action.type==="OPEN_PLUTO_NOTE"?artifact.type==="PLUTO_NOTE":artifact.type.startsWith("KABIR_")))throw new Error("Resource does not belong to the active student or has the wrong type.");label=artifact.title;}
 return {...actionCardOutputSchema.parse({studentId:input.studentId,requiresConfirmation:input.action.type==="SCHEDULE_REVISION",action:input.action,label,description:subjectName?`${subjectName} · ${input.action.type==="SCHEDULE_REVISION"?"Confirm to save this revision task.":"Open grounded practice."}`:"Open this grounded academic resource."}),subjectName};
}
