"use client";
import {PracticeQuiz} from "./practice-quiz";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
export function ActionResult({value}:{value:unknown}) {
 const r=value as {kind:string;artifact?:{title:string;content:string};instructions?:string;subject?:{name:string};result?:{applicability:string;uncertain:boolean;result:{title:string;summary:string;source:string;url:string}}};

 if(r.kind==="artifact")return <><h2>{r.artifact?.title}</h2><ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml>{r.artifact?.content??""}</ReactMarkdown></>;
 if(r.kind==="uzi"){const u=r.result;return <><h2>{u?.result.title}</h2><p>{u?.result.summary}</p><p>Applies to: {u?.applicability}</p><p>Curated reference; verify the current applicable ordinance with your examination cell.</p><a href={u?.result.url} target="_blank" rel="noreferrer">{u?.result.source}</a>{u?.uncertain&&<p>No authoritative local reference is available.</p>}</>;}
 return <><h2>{r.subject?.name} · Practice</h2><PracticeQuiz content={r.instructions??""}/></>;
}
