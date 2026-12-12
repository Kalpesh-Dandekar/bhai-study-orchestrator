import { randomUUID } from "node:crypto";
import { getAiEnvironment } from "@ai-services/config/environment";
import { estimatePaidTierCost } from "@ai-services/config/pricing";
import { GeminiAgentProvider } from "@ai-services/providers/gemini-provider";
import type { ActiveStudentContext, AgentProvider, ChatMessage, ProviderEvent, Trace } from "./types";

export type OrchestratorEvent = ProviderEvent | { type: "trace"; trace: Trace } | { type: "error"; code: string; message: string };

function classifyProviderError(error: unknown) {
  const internalMessage = error instanceof Error ? error.message : "Provider failed";
  const lower = internalMessage.toLowerCase();
  if (lower.includes("quota") || lower.includes("429") || lower.includes("resource_exhausted")) return { code: "QUOTA_EXCEEDED", message: "Gemini quota is currently unavailable. Please try again later." };
  if (lower.includes("404") || lower.includes("not found") || lower.includes("no longer available") || lower.includes("model") && lower.includes("unavailable")) return { code: "MODEL_UNAVAILABLE", message: "The configured Gemini model is unavailable." };
  if (lower.includes("timeout") || lower.includes("abort")) return { code: "TIMEOUT", message: "Gemini took too long to respond. Please try again." };
  if (lower.includes("config") || lower.includes("api key")) return { code: "MISSING_CONFIG", message: "Gemini is not configured correctly. Check the server environment settings." };
  return { code: "PROVIDER_ERROR", message: "Gemini could not complete the request. Please try again." };
}

export async function* runBhaiTurn(input: { studentId: string; signal?: AbortSignal; activeStudent?: ActiveStudentContext; messages: ChatMessage[]; provider?: AgentProvider; simulatePrimaryFailure?: boolean }): AsyncIterable<OrchestratorEvent> {
  const env = getAiEnvironment();
  const provider = input.provider ?? new GeminiAgentProvider();
  const started = performance.now();
  const trace: Trace = {
    turnId: randomUUID(), modelUsed: null, toolsCalled: [], specialistHandoffs: [], providerAttempts: [], totalLatencyMs: 0,
    tokenUsage: null, estimatedCostUsd: null,
    pricingNote: "Estimated using documented paid Standard rates; free-tier requests are free of charge.",
    fallbackTriggered: false, modelRequests: 0,
  };
  const history = input.messages.slice(-8).map(message => ({ ...message, content: message.content.slice(0, 4000) }));
  const activeStudent = input.activeStudent ?? { id: input.studentId, name: "Active student", semester: 0, university: "Unknown", branch: "Unknown", persona: "student" };
  if (activeStudent.id !== input.studentId) throw new Error("Active student context does not match the authenticated student.");
  let emittedText = false;
  let finishReason: string | null = null;
  let interruptionReason: string | null = null;

  for (const [index, model] of [env.PRIMARY_MODEL, env.FALLBACK_MODEL].entries()) {
    if (index === 1) trace.fallbackTriggered = true;
    trace.modelRequests++;
    const controller = new AbortController();
    const cancel = () => controller.abort(new Error("Request cancelled"));
    input.signal?.addEventListener("abort",cancel,{once:true});
    if(input.signal?.aborted) cancel();
    const timer = setTimeout(() => controller.abort(new Error("Provider timeout")), env.LLM_TIMEOUT_MS);
    const starts = new Map<string, { at: number; args: unknown }>();
    const queue: ProviderEvent[] = [];
    const onToolEvent = (event: ProviderEvent) => {
      queue.push(event);
      if (event.type === "tool-start") starts.set(event.name, { at: performance.now(), args: event.args });
      if (event.type === "tool-end") {
        const start = starts.get(event.name);
        trace.toolsCalled.push({ name: event.name, arguments: start?.args ?? null, durationMs: start ? Math.round(performance.now() - start.at) : 0, success: !(typeof event.result === "object" && event.result !== null && "error" in event.result) });
        starts.delete(event.name);
      }
      if (event.type === "specialist") trace.specialistHandoffs.push({ name: event.name, detail: event.detail });
    };

    try {
      if (index === 0 && input.simulatePrimaryFailure) throw new Error("Controlled primary failure");
      for await (const event of provider.stream({ studentId: input.studentId, activeStudent, modelId: model, messages: history, signal: controller.signal, onToolEvent })) {
        while (queue.length) yield queue.shift()!;
        if (event.type === "text" && event.text) emittedText = true;
        if (event.type === "usage") { trace.tokenUsage = event.usage; trace.modelUsed = event.model; }
        if (event.type === "finish") {
          finishReason = event.reason;
          interruptionReason = event.reason === "length" ? "OUTPUT_TOKEN_LIMIT" : event.reason === "tool-calls" ? "STEP_LIMIT" : event.reason === "stop" ? null : "PROVIDER_FINISH_" + event.reason.toUpperCase();
        }
        yield event;
      }
      while (queue.length) yield queue.shift()!;
      trace.providerAttempts.push({ model, success: true });
      trace.modelUsed ??= model;
      break;
    } catch (error) {
      for (const name of [...starts.keys()]) onToolEvent({ type: "tool-end", name, result: { error: "Tool interrupted before completion." } });
      while (queue.length) yield queue.shift()!;
      const failure = input.signal?.aborted ? {code:"CANCELLED",message:"Generation stopped."} : classifyProviderError(error);
      interruptionReason = input.signal?.aborted ? "CANCELLED" : controller.signal.aborted ? "TIMEOUT" : failure.code;
      trace.providerAttempts.push({ model, success: false, errorCode: failure.code });
      const mayFallback = !input.signal?.aborted && !emittedText && index === 0 && failure.code !== "MISSING_CONFIG" && failure.code !== "QUOTA_EXCEEDED";
      if (!mayFallback) {
        yield { type: "error", code: failure.code, message: emittedText ? "The Gemini response was interrupted. Please retry the request." : failure.message };
        break;
      }
    } finally {
      clearTimeout(timer);
      input.signal?.removeEventListener("abort",cancel);
    }
  }
  trace.totalLatencyMs = Math.round(performance.now() - started);
  Object.assign(trace, { finishReason, interruptionReason, timeoutMs: env.LLM_TIMEOUT_MS, maxOutputTokens: env.AGENT_MAX_OUTPUT_TOKENS, maxSteps: env.AGENT_MAX_STEPS });
  trace.estimatedCostUsd = estimatePaidTierCost(trace.modelUsed, trace.tokenUsage);
  yield { type: "trace", trace };
}
