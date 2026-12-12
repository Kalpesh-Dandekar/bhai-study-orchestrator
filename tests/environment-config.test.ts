import { afterEach, describe, expect, it } from "vitest";
import { getAiEnvironment } from "@ai-services/config/environment";

const names = ["PRIMARY_MODEL", "FALLBACK_MODEL", "LLM_TIMEOUT_MS"] as const;
const original = Object.fromEntries(names.map(name => [name, process.env[name]]));

afterEach(() => {
  for (const name of names) {
    const value = original[name];
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

describe("AI environment configuration", () => {
  it("applies defaults when model and timeout values are empty", () => {
    process.env.PRIMARY_MODEL = "";
    process.env.FALLBACK_MODEL = "   ";
    process.env.LLM_TIMEOUT_MS = "";
    expect(getAiEnvironment()).toMatchObject({
      PRIMARY_MODEL: "gemini-3.5-flash-lite",
      FALLBACK_MODEL: "gemini-3.1-flash-lite",
      LLM_TIMEOUT_MS: 60_000,
    });
  });

  it("loads explicit frontend workspace values", () => {
    process.env.PRIMARY_MODEL = "gemini-3.5-flash-lite";
    process.env.FALLBACK_MODEL = "gemini-3.1-flash-lite";
    process.env.LLM_TIMEOUT_MS = "20000";
    expect(getAiEnvironment()).toMatchObject({
      PRIMARY_MODEL: "gemini-3.5-flash-lite",
      FALLBACK_MODEL: "gemini-3.1-flash-lite",
      LLM_TIMEOUT_MS: 20_000,
    });
  });
});
