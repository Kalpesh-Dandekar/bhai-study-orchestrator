export const evaluationScenarios=[
 {prompt:"Plan my next three days for Operating Systems.",tools:["get_student_progress","get_weak_topics","get_study_plan","mutate_study_plan_or_recommend_action"]},
 {prompt:"What should I study for Operating Systems?",tools:["get_student_progress","get_weak_topics"]},
 {prompt:"How much should I study for Operating Systems?",tools:["get_student_progress","get_study_plan"]},
 {prompt:"How can I clear my ATKT in Operating Systems?",tools:["get_student_progress","get_weak_topics","get_agent_artifacts","get_study_plan","delegate_uzi"]},
 {prompt:"Where am I weak right now and what should I fix first?",tools:["get_weak_topics"]},
 {prompt:"What notes or Kabir packs have I already made for Operating Systems?",tools:["get_agent_artifacts"]},
 {prompt:"Generate a Deadlocks QBank.",tools:["get_agent_artifacts","delegate_kabir"]},
 {prompt:"Explain Banker's Algorithm.",tools:["get_agent_artifacts","delegate_lilic"]},
] as const;
