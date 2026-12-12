"use client";
import {useState} from "react";
export function practiceQuestions(content:string):string[]{return content.split(/\n+|;|\.(?:\s|$)/).map(s=>s.trim()).filter(Boolean);}
export function PracticeQuiz({content}:{content:string}){
 const questions=practiceQuestions(content);const [index,setIndex]=useState(0);const [answers,setAnswers]=useState<Record<number,string>>({});const [done,setDone]=useState(false);
 const completed=Object.values(answers).filter(a=>a.trim()).length;
 if(!questions.length)return <p>No saved questions are available for this subject. Open a saved pack to review available material.</p>;
 if(done)return <><h3>Practice complete</h3><p>{completed} of {questions.length} prompts completed.</p><p>Unscored written practice: this resource has no validated answer key. Review your answers against your course materials.</p>{questions.map((q,i)=><details key={i}><summary>{i+1}. {q}</summary><p>{answers[i]||"Not answered"}</p></details>)}<button onClick={()=>setDone(false)}>Review answers</button></>;
 return <><p>Saved-resource practice · unscored</p><p>Question {index+1} of {questions.length} · {completed} answered</p><progress max={questions.length} value={completed}/><h3>{questions[index]}</h3><label>Your written answer<textarea rows={6} value={answers[index]??""} onChange={e=>setAnswers(a=>({...a,[index]:e.target.value}))}/></label><p>No automated correctness grade is assigned without a validated answer key.</p><div className="chat-toolbar"><button disabled={index===0} onClick={()=>setIndex(i=>i-1)}>Previous</button>{index<questions.length-1?<button onClick={()=>setIndex(i=>i+1)}>Next</button>:<button disabled={completed!==questions.length} onClick={()=>setDone(true)}>Complete practice</button>}</div></>;
}
