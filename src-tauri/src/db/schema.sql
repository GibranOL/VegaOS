-- CORTANA OS — Schema v1.1

-- === MÓDULO: DIETA ===

CREATE TABLE IF NOT EXISTS meal_templates (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  label       TEXT NOT NULL UNIQUE,
  name        TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT 1,
  source_file TEXT,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS meals (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id  INTEGER NOT NULL REFERENCES meal_templates(id) ON DELETE CASCADE,
  meal_type    TEXT NOT NULL,
  time_suggest TEXT,
  position     INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS dishes (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  meal_id  INTEGER NOT NULL REFERENCES meals(id) ON DELETE CASCADE,
  name     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS dish_ingredients (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  dish_id   INTEGER NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
  name      TEXT NOT NULL,
  quantity  REAL,
  unit      TEXT
);

CREATE TABLE IF NOT EXISTS rotation_config (
  id             INTEGER PRIMARY KEY DEFAULT 1,
  template_order TEXT NOT NULL,         -- JSON: ["A","B","C"]
  start_date     DATE NOT NULL,
  rest_days      TEXT NOT NULL DEFAULT '[0]'
);

CREATE TABLE IF NOT EXISTS inventory (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  quantity     REAL,
  unit         TEXT,
  category     TEXT,
  purchased_at DATE,
  expires_at   DATE,
  is_depleted  BOOLEAN NOT NULL DEFAULT 0,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS consumption_log (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  inventory_id INTEGER NOT NULL REFERENCES inventory(id),
  quantity     REAL,
  note         TEXT,
  logged_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- === MÓDULO: PROYECTOS (para consistencia futura) ===

CREATE TABLE IF NOT EXISTS projects (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  name             TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'active',   -- 'active'|'paused'|'archived'
  progress         INTEGER NOT NULL DEFAULT 0,
  repo_url         TEXT,
  repo_local_path  TEXT,
  md_file_name     TEXT,
  started_at       DATE,
  archived_at      DATE,
  created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS project_features (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'pending',   -- 'pending'|'in_progress'|'done'
  start_date  DATE,
  end_date    DATE,
  position    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS project_sessions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id  INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  notes       TEXT NOT NULL,
  tags        TEXT NOT NULL DEFAULT '[]',         -- JSON array
  logged_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- === MÓDULO: SALUD ===

CREATE TABLE IF NOT EXISTS mood_logs (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  energy    INTEGER NOT NULL CHECK(energy BETWEEN 1 AND 10),
  stress    INTEGER NOT NULL CHECK(stress BETWEEN 1 AND 10),
  note      TEXT,
  note_type TEXT NOT NULL DEFAULT 'reflection',
  logged_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sleep_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  bedtime     DATETIME NOT NULL,
  wake_time   DATETIME NOT NULL,
  duration_h  REAL GENERATED ALWAYS AS (
                (JULIANDAY(wake_time) - JULIANDAY(bedtime)) * 24
              ) STORED,
  logged_date DATE NOT NULL DEFAULT (date('now'))
);

CREATE TABLE IF NOT EXISTS medications (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  schedule   TEXT NOT NULL,                  -- 'HH:MM' (24h internamente)
  frequency  TEXT NOT NULL DEFAULT 'daily',
  end_date   DATE,
  is_active  BOOLEAN NOT NULL DEFAULT 1,
  use_voice  BOOLEAN NOT NULL DEFAULT 1,
  notes      TEXT
);

CREATE TABLE IF NOT EXISTS medication_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  medication_id INTEGER NOT NULL REFERENCES medications(id),
  taken_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  was_taken     BOOLEAN NOT NULL DEFAULT 1
);

-- === MÓDULO: GYM ===

CREATE TABLE IF NOT EXISTS gym_plans (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  is_active  BOOLEAN NOT NULL DEFAULT 0,
  notes      TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS gym_sessions (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id      INTEGER NOT NULL REFERENCES gym_plans(id) ON DELETE CASCADE,
  day_of_week  INTEGER NOT NULL,        -- 0=Dom, 1=Lun, 6=Sáb
  session_name TEXT NOT NULL,
  session_type TEXT NOT NULL,           -- 'upper'|'lower'|'push'|'pull'|'rest'
  start_time   TEXT,
  end_time     TEXT,
  is_optional  BOOLEAN NOT NULL DEFAULT 0,
  cardio_note  TEXT                     -- 'Escalera Nivel 4, FC 130-150, máx 160'
);

CREATE TABLE IF NOT EXISTS exercises (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES gym_sessions(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  sets       INTEGER,
  reps       TEXT,
  position   INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS gym_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id  INTEGER NOT NULL REFERENCES gym_sessions(id),
  plan_id     INTEGER NOT NULL REFERENCES gym_plans(id),
  completed   BOOLEAN NOT NULL DEFAULT 1,
  notes       TEXT,
  logged_date DATE NOT NULL DEFAULT (date('now'))
);

-- === RECORDATORIOS ===

CREATE TABLE IF NOT EXISTS reminders (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  description TEXT,
  remind_at   TEXT NOT NULL,            -- 'HH:MM'
  frequency   TEXT NOT NULL DEFAULT 'daily',
  end_date    DATE,
  is_active   BOOLEAN NOT NULL DEFAULT 1,
  use_voice   BOOLEAN NOT NULL DEFAULT 0,
  voice_text  TEXT,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reminder_logs (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  reminder_id  INTEGER NOT NULL REFERENCES reminders(id),
  dismissed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  was_done     BOOLEAN NOT NULL DEFAULT 1
);

-- === MÓDULO: CALENDARIO (eventos creados/modificados por Cortana) ===

-- Eventos nuevos que Cortana crea (no existen en mock-data)
CREATE TABLE IF NOT EXISTS calendar_events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  date        DATE NOT NULL,                  -- YYYY-MM-DD
  time        TEXT NOT NULL,                  -- HH:MM
  title       TEXT NOT NULL,
  type        TEXT NOT NULL DEFAULT 'meditation',  -- EventType
  duration    INTEGER,                        -- minutos
  status      TEXT NOT NULL DEFAULT 'pending',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Overrides para eventos existentes (del mock-data): cambia hora o estado
CREATE TABLE IF NOT EXISTS event_overrides (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  date        DATE NOT NULL,                  -- YYYY-MM-DD
  event_title TEXT NOT NULL,                  -- coincide con CalendarEvent.title
  new_time    TEXT,                           -- HH:MM, null = sin cambio
  new_status  TEXT,                           -- 'pending'|'completed'|'skipped', null = sin cambio
  is_deleted  BOOLEAN NOT NULL DEFAULT 0,     -- true = evento eliminado ese día
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
