CREATE TABLE IF NOT EXISTS daily_visitors (
  study_day TEXT NOT NULL,
  anon_hash TEXT NOT NULL,
  referrer_host TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  device TEXT NOT NULL DEFAULT '',
  first_seen_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  PRIMARY KEY (study_day, anon_hash)
);

CREATE TABLE IF NOT EXISTS question_outcomes (
  study_day TEXT NOT NULL,
  anon_hash TEXT NOT NULL,
  question_id TEXT NOT NULL,
  mode TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL,
  parts_done INTEGER NOT NULL DEFAULT 0,
  parts_total INTEGER NOT NULL DEFAULT 0,
  parts_ok INTEGER NOT NULL DEFAULT 0,
  auto_checks INTEGER NOT NULL DEFAULT 0,
  reveals INTEGER NOT NULL DEFAULT 0,
  elapsed_sec INTEGER NOT NULL DEFAULT 0,
  first_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (study_day, anon_hash, question_id, mode)
);

CREATE INDEX IF NOT EXISTS idx_qo_day_mode ON question_outcomes (study_day, mode, status);
CREATE INDEX IF NOT EXISTS idx_qo_qid ON question_outcomes (question_id, status);

CREATE TABLE IF NOT EXISTS daily_counters (
  study_day TEXT NOT NULL,
  metric TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (study_day, metric)
);

CREATE TABLE IF NOT EXISTS daily_solvers (
  study_day TEXT NOT NULL,
  mode TEXT NOT NULL,
  anon_hash TEXT NOT NULL,
  solve_rank INTEGER NOT NULL,
  solved_at INTEGER NOT NULL,
  PRIMARY KEY (study_day, mode, anon_hash),
  UNIQUE (study_day, mode, solve_rank)
);

CREATE TABLE IF NOT EXISTS owner_sync (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL DEFAULT 0,
  payload TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS owner_records (
  section TEXT NOT NULL,
  id TEXT NOT NULL,
  value TEXT,
  version INTEGER NOT NULL,
  PRIMARY KEY (section, id)
);
CREATE INDEX IF NOT EXISTS owner_changes ON owner_records(version);
