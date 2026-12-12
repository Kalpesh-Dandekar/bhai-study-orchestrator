import {expect,it} from "vitest";
import {executionLabel} from "@frontend/components/chat/execution-label";
import {runBhaiTurn} from "@ai-services/agent/orchestrator";
it("maps actual tool statuses without exposing implementation names",()=>{
 expect(executionLabel("Completed get_student_progress")).toBe("Completed Checking your academic progress");
 expect(executionLabel("Failed delegate_uzi")).toBe("Failed Consulting Uzi");
});
it("preserves a real card before interrupted text and does not retry",async()=>{
 let calls=0;const events=[];
 for await(const e of runBhaiTurn({studentId:"rohan",messages:[{role:"user",content:"Help"}],provider:{async *stream(r){calls++;r.onToolEvent({type:"action-card",action:{type:"START_QUIZ",subjectId:"rohan-os"},label:"Practice",description:"OS"});yield{type:"text",text:"Partial"};throw new Error("Stream failed");}}}))events.push(e);
 expect(calls).toBe(1);expect(events.some(e=>e.type==="action-card")).toBe(true);expect(events.some(e=>e.type==="error")).toBe(true);
});
it("propagates request cancellation without fallback",async()=>{
 const controller=new AbortController();controller.abort();let calls=0;
 for await(const e of runBhaiTurn({studentId:"rohan",signal:controller.signal,messages:[{role:"user",content:"Help"}],provider:{async *stream(r){calls++;expect(r.signal.aborted).toBe(true);throw new Error("Request cancelled");yield{type:"text",text:"never"};}}}))void e;
 expect(calls).toBe(1);
});
