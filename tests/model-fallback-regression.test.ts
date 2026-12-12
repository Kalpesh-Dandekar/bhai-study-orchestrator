import { describe, expect, it } from "vitest";
import { runBhaiTurn } from "@ai-services/agent/orchestrator";
import type { AgentProvider } from "@ai-services/agent/types";
import { estimatePaidTierCost, GEMINI_STANDARD_PRICING } from "@ai-services/config/pricing";

describe("model compatibility and asynchronous fallback", () => {
  it("falls back when a model-unavailable failure arrives asynchronously before text", async () => {
    const models: string[] = [];
    const provider: AgentProvider = {
      async *stream(request) {
        models.push(request.modelId);
        await Promise.resolve();
        if (models.length === 1) throw new Error("HTTP 404: model is no longer available to new users");
        yield { type: "text", text: "Fallback response" };
        yield { type: "usage", usage: { inputTokens: 100, outputTokens: 20, totalTokens: 120 }, model: request.modelId };
      },
    };
    const events = [];
    for await (const event of runBhaiTurn({ studentId: "rohan", messages: [{ role: "user", content: "Help" }], provider })) events.push(event);
    const trace = events.find(event => event.type === "trace")!.trace;
    expect(models).toEqual(["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]);
    expect(trace).toMatchObject({ fallbackTriggered: true, modelRequests: 2, modelUsed: "gemini-3.1-flash-lite" });
    expect(events).toContainEqual({ type: "text", text: "Fallback response" });
  });

  it("limits unavailable-model fallback to one attempt and sanitizes the final error", async () => {
    let calls = 0;
    const provider: AgentProvider = { async *stream() { calls++; await Promise.resolve(); throw new Error("HTTP 404 raw provider payload with private request details"); yield { type: "text", text: "never" }; } };
    const events = [];
    for await (const event of runBhaiTurn({ studentId: "rohan", messages: [{ role: "user", content: "Help" }], provider })) events.push(event);
    expect(calls).toBe(2);
    const error = events.find(event => event.type === "error");
    expect(error).toEqual({ type: "error", code: "MODEL_UNAVAILABLE", message: "The configured Gemini model is unavailable." });
    expect(JSON.stringify(events)).not.toContain("private request details");
  });

  it("uses documented Standard pricing only when token usage is available", () => {
    expect(GEMINI_STANDARD_PRICING["gemini-3.5-flash-lite"]).toMatchObject({ inputPerMillionUsd: 0.30, outputPerMillionUsd: 2.50, freeTier: true });
    expect(estimatePaidTierCost("gemini-3.1-flash-lite", { inputTokens: 1_000_000, outputTokens: 1_000_000 })).toBe(1.75);
    expect(estimatePaidTierCost("unknown", { inputTokens: 1, outputTokens: 1 })).toBeNull();
  });
});
