-- ---------------------------------------------------------------------
-- EXPEDIENTES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS expedientes (
  id          TEXT PRIMARY KEY,
  abogado_id  TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  numero      TEXT NOT NULL,
  cliente     TEXT NOT NULL,
  asunto      TEXT NOT NULL,
  juzgado     TEXT DEFAULT '',
  ciudad      TEXT DEFAULT '',
  radicado    TEXT DEFAULT '',          -- radicado de 23 dígitos (Rama Judicial), opcional
  contraparte TEXT DEFAULT '',          -- parte contraria (la usa la Agenda Juridica)
  area        TEXT DEFAULT '',          -- laboral | administrativo | civil | constitucional ...
  estado      TEXT NOT NULL DEFAULT 'activo',
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_expedientes_abogado ON expedientes(abogado_id);

CREATE TABLE IF NOT EXISTS expediente_fases (
  id             TEXT PRIMARY KEY,
  expediente_id  TEXT NOT NULL REFERENCES expedientes(id) ON DELETE CASCADE,
  fase           TEXT NOT NULL,      -- investigacion | analisis | redaccion | revision | presentacion
  datos          TEXT NOT NULL,      -- JSON
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (expediente_id, fase)
);

CREATE TABLE IF NOT EXISTS chat_mensajes (
  id             TEXT PRIMARY KEY,
  expediente_id  TEXT NOT NULL REFERENCES expedientes(id) ON DELETE CASCADE,
  abogado_id     TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  rol            TEXT NOT NULL,      -- user | assistant
  contenido      TEXT NOT NULL,
  citas          TEXT,               -- JSON con el resultado del verificador de citas
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_chat_expediente ON chat_mensajes(expediente_id, created_at);

-- ---------------------------------------------------------------------
-- AUDITORÍA DE CONSULTAS IA (costos y calidad)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS consultas_ia (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  abogado_id            TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  expediente_id         TEXT,
  tipo                  TEXT NOT NULL,        -- chat | analisis | redaccion | revision | presentacion | marketing
  modelo                TEXT,
  tokens_entrada        INTEGER DEFAULT 0,
  tokens_salida         INTEGER DEFAULT 0,
  tokens_cache_lectura  INTEGER DEFAULT 0,
  citas_total           INTEGER DEFAULT 0,
  citas_no_verificadas  INTEGER DEFAULT 0,
  created_at            TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_consultas_abogado ON consultas_ia(abogado_id, created_at);
