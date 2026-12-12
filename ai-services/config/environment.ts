import "server-only";
import { z } from "zod";

const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalText = z.preprocess(blankToUndefined, z.string().min(1).optional());
const textWithDefault = (fallback: string) =>
  z.preprocess(blankToUndefined, z.string().min(1).default(fallback));
const numberWithDefault = (fallback: number, schema: z.ZodNumber) =>
  z.preprocess(blankToUndefined, z.coerce.number().pipe(schema).default(fallback));

const environmentSchema = z.object({
  GOOGLE_GENERATIVE_AI_API_KEY: optionalText,
  PRIMARY_MODEL: textWithDefault("gemini-3.5-flash-lite"),
  FALLBACK_MODEL: textWithDefault("gemini-3.1-flash-lite"),
  LLM_TIMEOUT_MS: numberWithDefault(60_000, z.number().int().positive()),
  AGENT_MAX_STEPS: numberWithDefault(6, z.number().int().min(1).max(8)),
  AGENT_MAX_OUTPUT_TOKENS: numberWithDefault(2_048, z.number().int().min(128).max(4096)),
});

export function getAiEnvironment() {
  const result = environmentSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error("AI configuration is invalid. Check the model names, timeout, step limit, and output-token settings.");
  }
  if (result.data.PRIMARY_MODEL === result.data.FALLBACK_MODEL) {
    throw new Error("AI configuration is invalid: primary and fallback models must be different.");
  }
  return result.data;
}
