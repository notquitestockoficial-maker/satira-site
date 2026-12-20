-- Depoimentos do público: "Conte sua experiência no show da Aztral".
CREATE TABLE IF NOT EXISTS depoimentos (
  id TEXT PRIMARY KEY,
  autor_id TEXT NOT NULL,
  nome TEXT NOT NULL,
  texto TEXT NOT NULL,
  show TEXT NOT NULL DEFAULT '',
  nota INTEGER,
  criado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS depoimentos_criado ON depoimentos(criado);
CREATE INDEX IF NOT EXISTS depoimentos_autor ON depoimentos(autor_id);
