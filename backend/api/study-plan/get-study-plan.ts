import "server-only";
import { apiError, ok } from "@backend/utils/api-response";
import { getStudyPlanTasks } from "@backend/services/student-service";

export async function handleGetStudyPlan(studentId: string) {
  try { return ok(await getStudyPlanTasks(studentId)); }
  catch (error) { return apiError(error); }
}
