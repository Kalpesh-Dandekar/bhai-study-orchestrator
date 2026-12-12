import { expect, it } from "vitest";
import { runBhaiTurn } from "@ai-services/agent/orchestrator";
import type { AgentProvider } from "@ai-services/agent/types";

it.each([['stop', null], ['length', 'OUTPUT_TOKEN_LIMIT'], ['tool-calls', 'STEP_LIMIT']])('records finish reason %s', async (reason, interruptionReason) => {
  const provider: AgentProvider = { async *stream() {
    yield { type: 'text', text: 'Answer' };
    yield { type: 'finish', reason: reason! };
  } };
  const events = [];
  for await (const event of runBhaiTurn({ studentId: 'rohan', messages: [{ role: 'user', content: 'Help' }], provider })) events.push(event);
  expect(events.find(event => event.type === 'trace')?.trace).toMatchObject({ finishReason: reason, interruptionReason });
  expect(events.some(event => event.type === 'error')).toBe(false);
});
