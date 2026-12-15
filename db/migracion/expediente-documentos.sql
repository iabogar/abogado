-- Documentos subidos a un expediente. Solo se guarda el texto extraído (no el archivo original). Idempotente.
CREATE TABLE IF NOT EXISTS expediente_documentos (
  id             TEXT PRIMARY KEY,
  expediente_id  TEXT NOT NULL REFERENCES expedientes(id) ON DELETE CASCADE,
  nombre         TEXT NOT NULL,            -- nombre original del archivo
  tipo           TEXT NOT NULL,            -- pdf | docx | txt
  tamano_bytes   INTEGER NOT NULL DEFAULT 0,
  texto          TEXT NOT NULL,            -- texto extraído
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_expediente_documentos ON expediente_documentos(expediente_id);
