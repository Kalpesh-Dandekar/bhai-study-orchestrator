import { handleGetStudentSnapshot } from "@backend/api/students/get-student-snapshot";
export const runtime = "nodejs";
export async function GET(_: Request, context: { params: Promise<{ studentId: string }> }) {
  const { studentId } = await context.params;
  return handleGetStudentSnapshot(studentId);
}
