"use client";
import { ChevronDown, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
export function PersonaSwitcher({students,selectedId}:{students:{id:string;name:string;persona:string}[];selectedId:string}){const router=useRouter();return <label className="persona-select"><UserRound size={16}/><span className="hidden sm:inline">Persona</span><select aria-label="Select student persona" value={selectedId} onChange={e=>router.push(`/?student=${encodeURIComponent(e.target.value)}`)}>{students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><ChevronDown size={15}/></label>}
