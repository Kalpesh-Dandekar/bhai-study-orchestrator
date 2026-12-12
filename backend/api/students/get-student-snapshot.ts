import "server-only";
import { apiError, ok } from "@backend/utils/api-response";
import { getStudentSnapshot } from "@backend/services/student-service";

export async function handleGetStudentSnapshot(studentId: string) {
  try { return ok(await getStudentSnapshot(studentId)); }
  catch (error) { return apiError(error); }
}
