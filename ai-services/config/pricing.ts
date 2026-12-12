import type { Usage } from "@ai-services/agent/types";

type ModelPrice = { inputPerMillionUsd: number; outputPerMillionUsd: number; freeTier: boolean };

export const GEMINI_STANDARD_PRICING: Record<string, ModelPrice> = {
  "gemini-3.5-flash-lite": { inputPerMillionUsd: 0.30, outputPerMillionUsd: 2.50, freeTier: true },
  "gemini-3.1-flash-lite": { inputPerMillionUsd: 0.25, outputPerMillionUsd: 1.50, freeTier: true },
};

export function estimatePaidTierCost(model: string | null, usage: Usage | null) {
  if (!model || !usage) return null;
  const pricing = GEMINI_STANDARD_PRICING[model];
  if (!pricing || usage.inputTokens == null || usage.outputTokens == null) return null;
  return Number((((usage.inputTokens * pricing.inputPerMillionUsd) + (usage.outputTokens * pricing.outputPerMillionUsd)) / 1_000_000).toFixed(8));
}
