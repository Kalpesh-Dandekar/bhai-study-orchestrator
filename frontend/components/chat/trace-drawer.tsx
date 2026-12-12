"use client";
import type { Trace } from "@ai-services/agent/types";
export function TraceDetails({value}:{value:unknown}) {
 const t=value as Trace & {finishReason?:string;interruptionReason?:string};
 const fields={Model:t.modelUsed,"Latency (ms)":t.totalLatencyMs,"Input tokens":t.tokenUsage?.inputTokens,"Output tokens":t.tokenUsage?.outputTokens,"Total tokens":t.tokenUsage?.totalTokens,"Estimated paid-tier USD":t.estimatedCostUsd,"Model requests":t.modelRequests,"Finish reason":t.finishReason,"Interruption reason":t.interruptionReason,"Fallback triggered":t.fallbackTriggered};
 return <><p>Paid-tier estimate only; this does not represent actual free-tier billing.</p><dl className="trace-metrics">{Object.entries(fields).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v==null?"Unavailable":String(v)}</dd></div>)}</dl><h3>Tool timeline</h3>{t.toolsCalled.map((tool,i)=><details key={i}><summary>{tool.success?"Completed":"Failed"} · {tool.name} · {tool.durationMs} ms</summary><pre>{JSON.stringify(tool.arguments,null,2)}</pre></details>)}<h3>Specialist handoffs</h3>{t.specialistHandoffs.map((s,i)=><p key={i}>{s.name}: {s.detail}</p>)}<h3>Provider attempts</h3>{t.providerAttempts.map((p,i)=><p key={i}>{p.model} · {p.success?"Completed":p.errorCode??"Failed"}</p>)}<details><summary>Raw JSON</summary><pre>{JSON.stringify(t,null,2)}</pre></details></>;
}
