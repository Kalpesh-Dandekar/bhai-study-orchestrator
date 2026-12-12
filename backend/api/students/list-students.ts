import "server-only";
import { apiError, ok } from "@backend/utils/api-response";
import { listStudents } from "@backend/services/student-service";

export async function handleListStudents() {
  try { return ok(await listStudents()); }
  catch (error) { return apiError(error); }
}
