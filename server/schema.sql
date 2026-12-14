CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  document_key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  credential_id TEXT NOT NULL UNIQUE,
  public_key TEXT NOT NULL,
  counter INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  purpose TEXT NOT NULL,
  challenge TEXT NOT NULL,
  member_id TEXT NOT NULL,
  document_key TEXT NOT NULL,
  name TEXT NOT NULL,
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS subscriptions (
  endpoint TEXT PRIMARY KEY,
  member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  subscription TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS deliveries (
  endpoint TEXT NOT NULL REFERENCES subscriptions(endpoint) ON DELETE CASCADE,
  show_id TEXT NOT NULL,
  sent INTEGER NOT NULL DEFAULT 1,
  retry_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (endpoint, show_id)
);

CREATE INDEX IF NOT EXISTS sessions_member ON sessions(member_id);
CREATE INDEX IF NOT EXISTS subscriptions_member ON subscriptions(member_id);
CREATE INDEX IF NOT EXISTS challenges_expiry ON challenges(expires);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);

-- Agenda editável pelo site (só membros administradores, listados em AGENDA_ADMINS)
CREATE TABLE IF NOT EXISTS agenda (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  time TEXT NOT NULL DEFAULT '',
  band TEXT NOT NULL,
  title TEXT NOT NULL,
  place TEXT NOT NULL,
  address TEXT NOT NULL DEFAULT '',
  link TEXT NOT NULL DEFAULT '',
  updated_by TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS agenda_date ON agenda(date);
