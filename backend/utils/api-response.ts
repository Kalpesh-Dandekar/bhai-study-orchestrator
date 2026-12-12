import { ZodError } from "zod";
import { AccessError, NotFoundError } from "@backend/services/student-service";

export const ok = <T>(data: T, init?: ResponseInit) => Response.json({ success: true, data }, init);
export function apiError(error: unknown) {
  if (error instanceof ZodError) { const fields=[...new Set(error.issues.map(issue=>String(issue.path.at(-1)??"request")))];const subject=fields.includes("subjectId");return Response.json({success:false,error:{code:"VALIDATION_ERROR",message:subject?"Select a valid subject from the active student's subjects. Ask Bhai to prepare a new card.":`Check these action fields: ${fields.join(", ")}. Ask Bhai to prepare a corrected card.`}},{status:400}); }
  if (error instanceof NotFoundError) return Response.json({ success: false, error: { code: "NOT_FOUND", message: error.message } }, { status: 404 });
  if (error instanceof AccessError) return Response.json({ success: false, error: { code: "INVALID_SUBJECT", message: error.message } }, { status: 400 });
  console.error(error); return Response.json({ success: false, error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." } }, { status: 500 });
}
