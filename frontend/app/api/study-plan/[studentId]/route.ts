import { handleGetStudyPlan } from "@backend/api/study-plan/get-study-plan";
export const runtime = "nodejs";
export async function GET(_: Request, context: { params: Promise<{ studentId: string }> }) {
  const { studentId } = await context.params;
  return handleGetStudyPlan(studentId);
}
