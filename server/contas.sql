-- Contas do site SAS (e-mail e senha), sessões, consentimentos e limites de tentativas.
CREATE TABLE IF NOT EXISTS contas (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  address_json TEXT,
  marketing INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS conta_sessoes (
  token_hash TEXT PRIMARY KEY,
  conta_id TEXT NOT NULL REFERENCES contas(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS conta_sessoes_conta ON conta_sessoes(conta_id);
CREATE TABLE IF NOT EXISTS conta_consentimentos (
  conta_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  version TEXT NOT NULL,
  accepted INTEGER NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS conta_consentimentos_conta ON conta_consentimentos(conta_id);
CREATE TABLE IF NOT EXISTS conta_limites (
  bucket_id TEXT PRIMARY KEY,
  hits INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
