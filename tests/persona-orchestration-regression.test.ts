import { describe, expect, it } from "vitest";
import { buildBhaiSystemPrompt } from "@ai-services/agent/system-prompt";
import { runBhaiTurn } from "@ai-services/agent/orchestrator";
import type { ActiveStudentContext, AgentProvider, ProviderRequest } from "@ai-services/agent/types";
import { bindActiveStudentId, modelScopedStudentInputSchema } from "@ai-services/providers/gemini-provider";
import { applyToolLifecycle, clearRunningTools } from "@frontend/components/chat/tool-status";

const rohan: ActiveStudentContext = {
  id: "rohan", name: "Rohan", semester: 5, university: "Mumbai University",
  branch: "Computer Engineering", persona: "ATKT recovery",
};

async function collect(provider: AgentProvider) {
  const events = [];
  for await (const event of runBhaiTurn({
    studentId: rohan.id, activeStudent: rohan, provider,
    messages: [{ role: "user", content: "How can I clear my ATKT in Operating Systems?" }],
  })) events.push(event);
  return events;
}

describe("active persona orchestration", () => {
  it("injects compact trusted persona context and forbids asking for an ID", () => {
    const prompt = buildBhaiSystemPrompt(rohan);
    expect(prompt).toContain("Student ID: rohan");
    expect(prompt).toContain("Name: Rohan");
    expect(prompt).toContain("Never ask the user for their student ID");
    expect(prompt).not.toContain("material_progress");
  });

  it("propagates the active persona to the provider", async () => {
    let received: ProviderRequest | undefined;
    const provider: AgentProvider = { async *stream(request) {
      received = request;
      yield { type: "text", text: "Grounded answer" };
      yield { type: "usage", usage: {}, model: request.modelId };
    } };
    await collect(provider);
    expect(received?.activeStudent).toEqual(rohan);
    expect(received?.studentId).toBe("rohan");
  });

  it("keeps student identity out of model arguments and binds it server-side", () => {
    expect(modelScopedStudentInputSchema.parse({ subject: "Operating Systems" })).toEqual({ subject: "Operating Systems" });
    const attemptedOverride = modelScopedStudentInputSchema.parse({ subject: "OS", studentId: "ananya" });
    expect(bindActiveStudentId("rohan", attemptedOverride)).toEqual({ subject: "OS", studentId: "rohan" });
  });

  it("rejects mismatched trusted persona context", async () => {
    const provider: AgentProvider = { async *stream() { yield { type: "text", text: "never" }; } };
    const consume = async () => { for await (const _ of runBhaiTurn({ studentId: "rohan", activeStudent: { ...rohan, id: "ananya" }, messages: [{ role: "user", content: "Help" }], provider })) void _; };
    await expect(consume()).rejects.toThrow("does not match");
  });

  it("continues through the deterministic Rohan ATKT tool fixture to final text", async () => {
    const tools = ["get_student_progress", "get_weak_topics", "get_agent_artifacts", "get_study_plan", "delegate_uzi", "mutate_study_plan_or_recommend_action"];
    const provider: AgentProvider = { async *stream(request) {
      for (const name of tools) {
        request.onToolEvent({ type: "tool-start", name, args: { studentId: request.studentId, subject: "Operating Systems" } });
        request.onToolEvent({ type: "tool-end", name, result: { grounded: true } });
        if (name === "delegate_uzi") request.onToolEvent({ type: "specialist", name: "Uzi", detail: "ATKT guidance" });
      }
      request.onToolEvent({ type: "action-card", action: { type: "START_QUIZ", subjectId: "rohan-os", moduleNumber: 2 }, label: "Start OS weak-topic quiz", description: "Review before starting." });
      yield { type: "text", text: "Rohan, use your OS weak topics, saved artifacts, and study plan; confirm the suggested Action Card." };
      yield { type: "usage", usage: { totalTokens: 42 }, model: request.modelId };
    } };
    const events = await collect(provider);
    expect(events.filter(event => event.type === "tool-end")).toHaveLength(tools.length);
    expect(events).toContainEqual(expect.objectContaining({ type: "action-card", label: "Start OS weak-topic quiz" }));
    expect(events.find(event => event.type === "text")).toEqual(expect.objectContaining({ text: expect.stringContaining("Rohan") }));
    const trace = events.find(event => event.type === "trace")!.trace;
    expect(trace.toolsCalled).toHaveLength(tools.length);
    expect(trace.specialistHandoffs).toContainEqual({ name: "Uzi", detail: "ATKT guidance" });
  });

  it("synthesizes a failed completion when a stream dies after tool start", async () => {
    const provider: AgentProvider = { async *stream(request) {
      request.onToolEvent({ type: "tool-start", name: "get_student_progress", args: { studentId: request.studentId } });
      throw new Error("provider stream failed");
      yield { type: "text", text: "never" };
    } };
    const events = await collect(provider);
    expect(events).toContainEqual({ type: "tool-end", name: "get_student_progress", result: { error: "Tool interrupted before completion." } });
    const trace = events.find(event => event.type === "trace")!.trace;
    expect(trace.toolsCalled).toEqual(expect.arrayContaining([expect.objectContaining({ name: "get_student_progress", success: false })]));
  });

  it("settles and cleans up frontend running indicators", () => {
    let statuses = applyToolLifecycle([], { type: "tool-start", name: "get_student_progress" });
    expect(statuses).toEqual(["Running get_student_progress"]);
    statuses = applyToolLifecycle(statuses, { type: "tool-end", name: "get_student_progress", result: { rows: [] } });
    expect(statuses).toEqual(["Completed get_student_progress"]);
    expect(clearRunningTools(["Running get_weak_topics", ...statuses])).toEqual(statuses);
  });
});
