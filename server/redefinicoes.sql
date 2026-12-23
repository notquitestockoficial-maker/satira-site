-- Links de redefinição de senha (uso único, gerados pela equipe com server/link-senha.mjs).
CREATE TABLE IF NOT EXISTS conta_redefinicoes (
  token_hash TEXT PRIMARY KEY,
  conta_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS conta_redefinicoes_conta ON conta_redefinicoes (conta_id);
