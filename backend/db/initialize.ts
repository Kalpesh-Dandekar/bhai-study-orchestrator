import type Database from "better-sqlite3";

export function initializeSchema(sqlite: Database.Database) {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS students (id TEXT PRIMARY KEY, name TEXT NOT NULL, semester INTEGER NOT NULL CHECK(semester > 0), university TEXT NOT NULL, branch TEXT NOT NULL, persona TEXT NOT NULL, study_streak INTEGER NOT NULL DEFAULT 0 CHECK(study_streak >= 0), daily_target_hours REAL NOT NULL CHECK(daily_target_hours >= 0), actual_reading_hours REAL NOT NULL CHECK(actual_reading_hours >= 0));
    CREATE TABLE IF NOT EXISTS subjects (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE, name TEXT NOT NULL, code TEXT NOT NULL, semester INTEGER NOT NULL, is_atkt INTEGER NOT NULL DEFAULT 0, exam_date TEXT, UNIQUE(student_id, code));
    CREATE TABLE IF NOT EXISTS material_progress (id TEXT PRIMARY KEY, subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE, type TEXT NOT NULL CHECK(type IN ('BH_NOTES','PYQ','VIVA_IMP','QBANK')), total_units INTEGER NOT NULL CHECK(total_units >= 0), completed_units INTEGER NOT NULL DEFAULT 0 CHECK(completed_units >= 0 AND completed_units <= total_units), unit_label TEXT NOT NULL, UNIQUE(subject_id, type));
    CREATE TABLE IF NOT EXISTS module_performance (id TEXT PRIMARY KEY, subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE, module_number INTEGER NOT NULL, module_name TEXT NOT NULL, quiz_score REAL, quiz_max_score REAL, lab_score REAL, lab_max_score REAL, last_assessment_date TEXT, UNIQUE(subject_id, module_number));
    CREATE TABLE IF NOT EXISTS artifacts (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE, subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE, module_number INTEGER, type TEXT NOT NULL CHECK(type IN ('PLUTO_NOTE','KABIR_QBANK','KABIR_PYQ','KABIR_VIVA','KABIR_FORMULA','LILIC_DOUBT')), title TEXT NOT NULL, content TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS study_plan_tasks (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE, subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE, title TEXT NOT NULL, description TEXT NOT NULL, scheduled_date TEXT NOT NULL, duration_minutes INTEGER NOT NULL CHECK(duration_minutes > 0), priority TEXT NOT NULL CHECK(priority IN ('low','medium','high','critical')), is_completed INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, source TEXT NOT NULL CHECK(source IN ('seed','manual','bhai')));
    CREATE INDEX IF NOT EXISTS subjects_student_idx ON subjects(student_id);
    CREATE INDEX IF NOT EXISTS materials_subject_idx ON material_progress(subject_id);
    CREATE INDEX IF NOT EXISTS modules_subject_idx ON module_performance(subject_id);
    CREATE INDEX IF NOT EXISTS artifacts_student_idx ON artifacts(student_id);
    CREATE INDEX IF NOT EXISTS tasks_student_date_idx ON study_plan_tasks(student_id, scheduled_date);
  `);
  const columns = sqlite.prepare("PRAGMA table_info(study_plan_tasks)").all() as { name: string }[];
  if (!columns.some(column => column.name === "idempotency_key")) {
    sqlite.exec("ALTER TABLE study_plan_tasks ADD COLUMN idempotency_key TEXT");
  }
  sqlite.exec("CREATE UNIQUE INDEX IF NOT EXISTS tasks_idempotency_idx ON study_plan_tasks(idempotency_key) WHERE idempotency_key IS NOT NULL");
}
