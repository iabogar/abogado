-- Glosario por expediente. Idempotente (IF NOT EXISTS).
CREATE TABLE IF NOT EXISTS glosario_expediente (
  id             TEXT PRIMARY KEY,
  expediente_id  TEXT NOT NULL REFERENCES expedientes(id) ON DELETE CASCADE,
  termino        TEXT NOT NULL,
  definicion     TEXT NOT NULL,
  origen         TEXT NOT NULL DEFAULT 'sistema',   -- sistema | abogado
  fuente         TEXT DEFAULT '',                   -- documento o norma de la que sale el término
  verificado     INTEGER NOT NULL DEFAULT 0,
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_glosario_expediente ON glosario_expediente(expediente_id);
