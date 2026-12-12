import type { AgentProvider } from "@ai-services/agent/types";
export const fallbackDemoProvider:AgentProvider={async *stream(request){
 yield {type:"text",text:"**SIMULATED FALLBACK DEMONSTRATION — OFFLINE FIXTURE**\n\nThe primary attempt was deliberately failed. This response comes from a deterministic mock on the secondary orchestration path, not Gemini. No generation tokens were consumed. Inspect Developer Trace for both attempts and fallbackTriggered: true."};
 yield {type:"finish",reason:"stop"};
 void request;
}};
