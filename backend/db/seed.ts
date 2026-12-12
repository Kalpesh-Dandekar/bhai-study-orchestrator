import type { BhaiDb } from "./connection";
import { artifacts, materialProgress, modulePerformance, students, studyPlanTasks, subjects } from "./schema";

const isoDay = (offset: number, base = new Date()) => { const d = new Date(base); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };
const isoTime = (offset: number, base = new Date()) => { const d = new Date(base); d.setDate(d.getDate() + offset); return d.toISOString(); };

export async function seedDatabase(db: BhaiDb, baseDate = new Date()) {
  await db.insert(students).values([
    { id: "rohan", name: "Rohan Mehta", semester: 5, university: "Mumbai University", branch: "Computer Engineering", persona: "At-risk learner rebuilding momentum before an Operating Systems ATKT exam.", studyStreak: 3, dailyTargetHours: 5, actualReadingHours: 2.6 },
    { id: "ananya", name: "Ananya Iyer", semester: 7, university: "Mumbai University", branch: "Information Technology", persona: "Organised exam-week student balancing several close examinations.", studyStreak: 12, dailyTargetHours: 6, actualReadingHours: 5.2 },
    { id: "aarav", name: "Aarav Shah", semester: 3, university: "Pune University", branch: "Electronics & Telecommunication", persona: "Capable but inconsistent learner who needs short, accountable study blocks.", studyStreak: 1, dailyTargetHours: 4, actualReadingHours: 1.3 },
  ]).onConflictDoNothing();

  await db.insert(subjects).values([
    { id: "rohan-os", studentId: "rohan", name: "Operating Systems", code: "CSC501", semester: 5, isAtkt: true, examDate: isoDay(4, baseDate) },
    { id: "rohan-dbms", studentId: "rohan", name: "Database Management Systems", code: "CSC502", semester: 5, isAtkt: false, examDate: isoDay(11, baseDate) },
    { id: "rohan-cn", studentId: "rohan", name: "Computer Networks", code: "CSC503", semester: 5, isAtkt: false, examDate: isoDay(15, baseDate) },
    { id: "ananya-ml", studentId: "ananya", name: "Machine Learning", code: "IT701", semester: 7, isAtkt: false, examDate: isoDay(3, baseDate) },
    { id: "ananya-cloud", studentId: "ananya", name: "Cloud Computing", code: "IT702", semester: 7, isAtkt: false, examDate: isoDay(6, baseDate) },
    { id: "ananya-crypto", studentId: "ananya", name: "Cryptography", code: "IT703", semester: 7, isAtkt: false, examDate: isoDay(9, baseDate) },
    { id: "aarav-signals", studentId: "aarav", name: "Signals and Systems", code: "EXTC301", semester: 3, isAtkt: false, examDate: isoDay(12, baseDate) },
    { id: "aarav-devices", studentId: "aarav", name: "Electronic Devices", code: "EXTC302", semester: 3, isAtkt: false, examDate: isoDay(16, baseDate) },
    { id: "aarav-math", studentId: "aarav", name: "Engineering Mathematics III", code: "MTH301", semester: 3, isAtkt: false, examDate: isoDay(8, baseDate) },
  ]).onConflictDoNothing();

  await db.insert(materialProgress).values([
    { id: "rp-os-notes", subjectId: "rohan-os", type: "BH_NOTES", totalUnits: 31, completedUnits: 13, unitLabel: "pages" },
    { id: "rp-os-pyq", subjectId: "rohan-os", type: "PYQ", totalUnits: 3, completedUnits: 0, unitLabel: "papers" },
    { id: "rp-db-notes", subjectId: "rohan-dbms", type: "BH_NOTES", totalUnits: 40, completedUnits: 30, unitLabel: "pages" },
    { id: "rp-db-q", subjectId: "rohan-dbms", type: "QBANK", totalUnits: 80, completedUnits: 52, unitLabel: "questions" },
    { id: "rp-cn-notes", subjectId: "rohan-cn", type: "BH_NOTES", totalUnits: 36, completedUnits: 22, unitLabel: "pages" },
    { id: "ap-ml-notes", subjectId: "ananya-ml", type: "BH_NOTES", totalUnits: 50, completedUnits: 43, unitLabel: "pages" },
    { id: "ap-ml-pyq", subjectId: "ananya-ml", type: "PYQ", totalUnits: 5, completedUnits: 3, unitLabel: "papers" },
    { id: "ap-cloud-notes", subjectId: "ananya-cloud", type: "BH_NOTES", totalUnits: 42, completedUnits: 35, unitLabel: "pages" },
    { id: "ap-cloud-pyq", subjectId: "ananya-cloud", type: "PYQ", totalUnits: 4, completedUnits: 2, unitLabel: "papers" },
    { id: "ap-crypto-notes", subjectId: "ananya-crypto", type: "BH_NOTES", totalUnits: 38, completedUnits: 29, unitLabel: "pages" },
    { id: "ap-crypto-pyq", subjectId: "ananya-crypto", type: "PYQ", totalUnits: 4, completedUnits: 1, unitLabel: "papers" },
    { id: "av-sig-notes", subjectId: "aarav-signals", type: "BH_NOTES", totalUnits: 45, completedUnits: 14, unitLabel: "pages" },
    { id: "av-sig-q", subjectId: "aarav-signals", type: "QBANK", totalUnits: 60, completedUnits: 12, unitLabel: "questions" },
    { id: "av-dev-notes", subjectId: "aarav-devices", type: "BH_NOTES", totalUnits: 40, completedUnits: 17, unitLabel: "pages" },
    { id: "av-math-pyq", subjectId: "aarav-math", type: "PYQ", totalUnits: 5, completedUnits: 1, unitLabel: "papers" },
  ]).onConflictDoNothing();

  await db.insert(modulePerformance).values([
    { id: "rm-os3", subjectId: "rohan-os", moduleNumber: 3, moduleName: "Deadlocks", quizScore: 3, quizMaxScore: 10, labScore: 6, labMaxScore: 20, lastAssessmentDate: isoDay(-3, baseDate) },
    { id: "rm-os4", subjectId: "rohan-os", moduleNumber: 4, moduleName: "Memory Management", quizScore: 4, quizMaxScore: 10, labScore: 5, labMaxScore: 10, lastAssessmentDate: isoDay(-2, baseDate) },
    { id: "rm-db3", subjectId: "rohan-dbms", moduleNumber: 3, moduleName: "Normalization", quizScore: 7, quizMaxScore: 10, labScore: 16, labMaxScore: 20, lastAssessmentDate: isoDay(-6, baseDate) },
    { id: "rm-cn2", subjectId: "rohan-cn", moduleNumber: 2, moduleName: "Data Link Layer", quizScore: 6, quizMaxScore: 10, labScore: 13, labMaxScore: 20, lastAssessmentDate: isoDay(-5, baseDate) },
    { id: "am-ml4", subjectId: "ananya-ml", moduleNumber: 4, moduleName: "Ensemble Learning", quizScore: 6, quizMaxScore: 10, labScore: 14, labMaxScore: 20, lastAssessmentDate: isoDay(-2, baseDate) },
    { id: "am-cl3", subjectId: "ananya-cloud", moduleNumber: 3, moduleName: "Cloud Security", quizScore: 5, quizMaxScore: 10, labScore: 13, labMaxScore: 20, lastAssessmentDate: isoDay(-4, baseDate) },
    { id: "am-cr2", subjectId: "ananya-crypto", moduleNumber: 2, moduleName: "Public Key Cryptography", quizScore: 7, quizMaxScore: 10, lastAssessmentDate: isoDay(-5, baseDate) },
    { id: "ar-sig2", subjectId: "aarav-signals", moduleNumber: 2, moduleName: "Fourier Series", quizScore: 3, quizMaxScore: 10, labScore: 6, labMaxScore: 20, lastAssessmentDate: isoDay(-7, baseDate) },
    { id: "ar-dev3", subjectId: "aarav-devices", moduleNumber: 3, moduleName: "BJT Biasing", quizScore: 4, quizMaxScore: 10, labScore: 9, labMaxScore: 20, lastAssessmentDate: isoDay(-9, baseDate) },
    { id: "ar-ma2", subjectId: "aarav-math", moduleNumber: 2, moduleName: "Laplace Transforms", quizScore: 2, quizMaxScore: 10, lastAssessmentDate: isoDay(-8, baseDate) },
  ]).onConflictDoNothing();

  await db.insert(artifacts).values([
    { id: "ra-pluto", studentId: "rohan", subjectId: "rohan-os", moduleNumber: 3, type: "PLUTO_NOTE", title: "Banker's Algorithm — Safe State Method", content: "1. Form Need = Max − Allocation. 2. Find a process whose Need ≤ Available. 3. Simulate completion and release its allocation. 4. Repeat. A full safe sequence proves the state is safe; failure to find a process indicates an unsafe state, not necessarily a current deadlock.", createdAt: isoTime(-3, baseDate) },
    { id: "ra-kabir", studentId: "rohan", subjectId: "rohan-os", moduleNumber: 3, type: "KABIR_QBANK", title: "Deadlocks High-Yield QBank", content: "Q1 Define the four Coffman conditions. Q2 Compare prevention and avoidance. Q3 Solve a Banker's Algorithm safety sequence. Q4 Draw and interpret a resource-allocation graph. Q5 Explain deadlock detection and recovery.", createdAt: isoTime(-2, baseDate) },
    { id: "ra-lilic", studentId: "rohan", subjectId: "rohan-os", moduleNumber: 4, type: "LILIC_DOUBT", title: "Paging vs segmentation confusion", content: "Resolved: paging divides physical and logical memory into fixed-size units; segmentation follows variable-size logical program units. Paging avoids external fragmentation, while segmentation preserves a programmer-facing logical view.", createdAt: isoTime(-1, baseDate) },
    { id: "aa-pluto", studentId: "ananya", subjectId: "ananya-ml", moduleNumber: 4, type: "PLUTO_NOTE", title: "Bagging, Boosting and Stacking", content: "Bagging trains learners independently to reduce variance; boosting trains sequentially to correct errors and reduce bias; stacking learns a meta-model over base predictions.", createdAt: isoTime(-4, baseDate) },
    { id: "aa-kabir", studentId: "ananya", subjectId: "ananya-cloud", moduleNumber: 3, type: "KABIR_PYQ", title: "Cloud Security PYQ Pack", content: "Curated questions: shared responsibility model, IAM least privilege, encryption at rest/in transit, tenant isolation, and incident response. Includes marks-weighted answer outlines.", createdAt: isoTime(-3, baseDate) },
    { id: "aa-lilic", studentId: "ananya", subjectId: "ananya-crypto", moduleNumber: 2, type: "LILIC_DOUBT", title: "Why RSA needs padding", content: "Resolved: textbook RSA is deterministic and algebraically malleable. Secure schemes use randomized, structured padding such as OAEP to resist chosen-plaintext attacks.", createdAt: isoTime(-2, baseDate) },
    { id: "aa-formula", studentId: "ananya", subjectId: "ananya-ml", moduleNumber: 2, type: "KABIR_FORMULA", title: "ML Metrics Formula Sheet", content: "Precision = TP/(TP+FP); Recall = TP/(TP+FN); F1 = 2PR/(P+R); MSE = Σ(y−ŷ)²/n; entropy = −Σp log₂p.", createdAt: isoTime(-1, baseDate) },
    { id: "ava-pluto", studentId: "aarav", subjectId: "aarav-signals", moduleNumber: 2, type: "PLUTO_NOTE", title: "Fourier Series Essentials", content: "A periodic signal is represented as weighted harmonics. For trigonometric form, compute a0, an and bn over one full period; use symmetry before integrating to eliminate zero coefficients.", createdAt: isoTime(-5, baseDate) },
    { id: "ava-lilic", studentId: "aarav", subjectId: "aarav-math", moduleNumber: 2, type: "LILIC_DOUBT", title: "Initial-value theorem", content: "Resolved: if limits exist, f(0+) = lim(s→∞) sF(s). Check the transform's poles and avoid applying the theorem when impulses or invalid asymptotic behaviour are present.", createdAt: isoTime(-3, baseDate) },
  ]).onConflictDoNothing();

  await db.insert(studyPlanTasks).values([
    { id: "rt-overdue", studentId: "rohan", subjectId: "rohan-os", title: "Finish Deadlocks revision", description: "Review Coffman conditions and solve five QBank questions.", scheduledDate: isoDay(-1, baseDate), durationMinutes: 75, priority: "critical", isCompleted: false, createdAt: isoTime(-4, baseDate), source: "seed" },
    { id: "rt-today", studentId: "rohan", subjectId: "rohan-os", title: "Memory management sprint", description: "Read 9 notes pages and practise two paging numericals.", scheduledDate: isoDay(0, baseDate), durationMinutes: 90, priority: "critical", isCompleted: false, createdAt: isoTime(-3, baseDate), source: "seed" },
    { id: "at-ml", studentId: "ananya", subjectId: "ananya-ml", title: "Complete ML PYQ 4", description: "Timed attempt followed by error review.", scheduledDate: isoDay(1, baseDate), durationMinutes: 120, priority: "high", isCompleted: false, createdAt: isoTime(-3, baseDate), source: "seed" },
    { id: "at-cloud", studentId: "ananya", subjectId: "ananya-cloud", title: "Cloud security recap", description: "Revise IAM and shared responsibility notes.", scheduledDate: isoDay(2, baseDate), durationMinutes: 60, priority: "medium", isCompleted: false, createdAt: isoTime(-2, baseDate), source: "seed" },
    { id: "at-crypto", studentId: "ananya", subjectId: "ananya-crypto", title: "RSA practice set", description: "Solve three modular arithmetic questions.", scheduledDate: isoDay(4, baseDate), durationMinutes: 75, priority: "high", isCompleted: false, createdAt: isoTime(-1, baseDate), source: "seed" },
    { id: "avt-sig", studentId: "aarav", subjectId: "aarav-signals", title: "Fourier coefficient practice", description: "Solve the two missed tutorial problems.", scheduledDate: isoDay(-3, baseDate), durationMinutes: 60, priority: "high", isCompleted: false, createdAt: isoTime(-7, baseDate), source: "seed" },
    { id: "avt-dev", studentId: "aarav", subjectId: "aarav-devices", title: "BJT biasing worksheet", description: "Complete bias-point calculations and verify units.", scheduledDate: isoDay(-1, baseDate), durationMinutes: 45, priority: "high", isCompleted: false, createdAt: isoTime(-5, baseDate), source: "seed" },
    { id: "avt-math", studentId: "aarav", subjectId: "aarav-math", title: "Laplace transform reset", description: "Twenty-minute concept recap plus four transforms.", scheduledDate: isoDay(1, baseDate), durationMinutes: 40, priority: "medium", isCompleted: false, createdAt: isoTime(-2, baseDate), source: "seed" },
  ]).onConflictDoNothing();
}
