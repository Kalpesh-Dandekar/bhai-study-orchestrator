import { getArtifacts } from "@backend/services/student-service";
import { enforceActiveStudent,resolveSubject,type ToolContext } from "./context";
import { artifactsOutputSchema,scopedStudentInputSchema } from "./schemas";
const summarize=(value:string)=>value.replace(/\s+/g," ").slice(0,220);
export async function getAgentArtifacts(raw:unknown,ctx:ToolContext){const input=scopedStudentInputSchema.parse(raw);enforceActiveStudent(input.studentId,ctx.activeStudentId);const subject=await resolveSubject(input.studentId,input.subject,ctx.db);const rows=await getArtifacts(input.studentId,subject?.id,ctx.db);return artifactsOutputSchema.parse({studentId:input.studentId,artifacts:rows.map(a=>({id:a.id,subjectId:a.subjectId,moduleNumber:a.moduleNumber,type:a.type,title:a.title,createdAt:a.createdAt,summary:summarize(a.content)}))});}
