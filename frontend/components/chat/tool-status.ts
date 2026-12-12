export type ToolLifecycleEvent =
  | { type: "tool-start"; name: string }
  | { type: "tool-end"; name: string; result?: unknown };

const isFailure = (result: unknown) =>
  typeof result === "object" && result !== null && "error" in result;

export function applyToolLifecycle(events: string[], event: ToolLifecycleEvent) {
  const running = `Running ${event.name}`;
  if (event.type === "tool-start") return [...events.filter(item => item !== running), running];
  const settled = events.filter(item => item !== running);
  return [...settled, `${isFailure(event.result) ? "Failed" : "Completed"} ${event.name}`];
}

export function clearRunningTools(events: string[]) {
  return events.filter(item => !item.startsWith("Running "));
}
