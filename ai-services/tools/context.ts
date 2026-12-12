import type { BhaiDb } from "@backend/db/connection";
import { getStudentSubjects } from "@backend/services/student-service";

export type ToolContext={activeStudentId:string;db?:BhaiDb};
export function enforceActiveStudent(inputStudentId:string,activeStudentId:string){if(inputStudentId!==activeStudentId)throw new Error("Student identity mismatch.");}
export async function resolveSubject(studentId:string,query:string|undefined,db?:BhaiDb){if(!query)return undefined;const subjects=await getStudentSubjects(studentId,db);const normalized=query.toLowerCase();const found=subjects.find(s=>{const acronym=s.name.split(/\s+/).map(word=>word[0]).join("").toLowerCase();return s.id===query||s.code.toLowerCase()===normalized||s.name.toLowerCase().includes(normalized)||acronym===normalized;});if(!found)throw new Error("Subject does not belong to the active student.");return found;}
