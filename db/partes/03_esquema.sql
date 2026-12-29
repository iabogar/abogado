-- ---------------------------------------------------------------------
-- NORMAS  (texto LITERAL desde fuente oficial; url_fuente obligatoria)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS normas (
  id             TEXT PRIMARY KEY,                 -- ej: cst-art-64
  tipo           TEXT NOT NULL,                    -- constitucion | ley | decreto | codigo
  numero         TEXT NOT NULL,                    -- ej: 2663 / 1437 / 1991
  anio           TEXT NOT NULL,
  nombre_norma   TEXT NOT NULL,                    -- ej: Código Sustantivo del Trabajo
  alias          TEXT DEFAULT '',                  -- ej: CST, CPACA, CGP, C.C.
  articulo       TEXT NOT NULL,                    -- "64", "65A", "transitorio 1"
  titulo         TEXT DEFAULT '',                  -- epígrafe del artículo, si lo tiene
  contenido      TEXT NOT NULL,                    -- texto literal
  materia        TEXT DEFAULT '',                  -- laboral | administrativo | civil | constitucional ...
  vigencia       TEXT NOT NULL DEFAULT 'desconocida', -- vigente | modificado | derogado | inexequible | desconocida
  notas_vigencia TEXT DEFAULT '',                  -- notas de modificación / derogatoria tomadas de la fuente
  vigencia_confirmada INTEGER NOT NULL DEFAULT 0,  -- 1 = un abogado confirmó la vigencia contra la fuente oficial
  vigencia_confirmada_por TEXT,  -- id del abogado que confirmó la vigencia
  vigencia_confirmada_at TEXT,   -- fecha de la confirmación
  url_fuente     TEXT NOT NULL,
  verificado     INTEGER NOT NULL DEFAULT 0,       -- 1 = revisado por una persona contra la fuente
  created_at     TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at     TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (tipo, numero, anio, articulo)
);
CREATE INDEX IF NOT EXISTS idx_normas_ref ON normas(alias, articulo);

CREATE VIRTUAL TABLE IF NOT EXISTS normas_fts USING fts5(
  nombre_norma, alias, articulo, titulo, contenido, materia,
  content='normas', content_rowid='rowid',
  tokenize='unicode61 remove_diacritics 2'
);
CREATE TRIGGER IF NOT EXISTS normas_ai AFTER INSERT ON normas BEGIN
  INSERT INTO normas_fts(rowid, nombre_norma, alias, articulo, titulo, contenido, materia)
  VALUES (new.rowid, new.nombre_norma, new.alias, new.articulo, new.titulo, new.contenido, new.materia);
END;
CREATE TRIGGER IF NOT EXISTS normas_ad AFTER DELETE ON normas BEGIN
  INSERT INTO normas_fts(normas_fts, rowid, nombre_norma, alias, articulo, titulo, contenido, materia)
  VALUES ('delete', old.rowid, old.nombre_norma, old.alias, old.articulo, old.titulo, old.contenido, old.materia);
END;
CREATE TRIGGER IF NOT EXISTS normas_au AFTER UPDATE ON normas BEGIN
  INSERT INTO normas_fts(normas_fts, rowid, nombre_norma, alias, articulo, titulo, contenido, materia)
  VALUES ('delete', old.rowid, old.nombre_norma, old.alias, old.articulo, old.titulo, old.contenido, old.materia);
  INSERT INTO normas_fts(rowid, nombre_norma, alias, articulo, titulo, contenido, materia)
  VALUES (new.rowid, new.nombre_norma, new.alias, new.articulo, new.titulo, new.contenido, new.materia);
END;

-- ---------------------------------------------------------------------
-- SENTENCIAS  (solo con url_fuente de la relatoría oficial)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sentencias (
  id            TEXT PRIMARY KEY,                  -- ej: cc-t-760-08
  numero        TEXT NOT NULL UNIQUE,              -- formato normalizado: T-760/08, C-590/05, SU-111/97, SL1456-2018
  corte         TEXT NOT NULL,                     -- Corte Constitucional | Corte Suprema de Justicia | Consejo de Estado
  sala          TEXT DEFAULT '',
  fecha         TEXT DEFAULT '',
  magistrado    TEXT DEFAULT '',
  asunto        TEXT DEFAULT '',                   -- temas/descriptores tomados de la fuente
  extracto      TEXT DEFAULT '',                   -- texto tomado de la fuente (síntesis o temas)
  decision      TEXT DEFAULT '',
  norma_citada  TEXT DEFAULT '',
  url_fuente    TEXT NOT NULL,
  verificado    INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE VIRTUAL TABLE IF NOT EXISTS sentencias_fts USING fts5(
  numero, asunto, extracto, decision, norma_citada,
  content='sentencias', content_rowid='rowid',
  tokenize='unicode61 remove_diacritics 2'
);
CREATE TRIGGER IF NOT EXISTS sentencias_ai AFTER INSERT ON sentencias BEGIN
  INSERT INTO sentencias_fts(rowid, numero, asunto, extracto, decision, norma_citada)
  VALUES (new.rowid, new.numero, new.asunto, new.extracto, new.decision, new.norma_citada);
END;
CREATE TRIGGER IF NOT EXISTS sentencias_ad AFTER DELETE ON sentencias BEGIN
  INSERT INTO sentencias_fts(sentencias_fts, rowid, numero, asunto, extracto, decision, norma_citada)
  VALUES ('delete', old.rowid, old.numero, old.asunto, old.extracto, old.decision, old.norma_citada);
END;
CREATE TRIGGER IF NOT EXISTS sentencias_au AFTER UPDATE ON sentencias BEGIN
  INSERT INTO sentencias_fts(sentencias_fts, rowid, numero, asunto, extracto, decision, norma_citada)
  VALUES ('delete', old.rowid, old.numero, old.asunto, old.extracto, old.decision, old.norma_citada);
  INSERT INTO sentencias_fts(rowid, numero, asunto, extracto, decision, norma_citada)
  VALUES (new.rowid, new.numero, new.asunto, new.extracto, new.decision, new.norma_citada);
END;

-- ---------------------------------------------------------------------
-- CONTENIDO DE APOYO (pendiente de revisión por un abogado: verificado = 0)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS glosario (
  id          TEXT PRIMARY KEY,
  termino     TEXT NOT NULL,
  definicion  TEXT NOT NULL,
  area        TEXT DEFAULT '',
  sinonimos   TEXT DEFAULT '',
  ejemplo     TEXT DEFAULT '',
  verificado  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS terminos_procesales (
  id            TEXT PRIMARY KEY,
  nombre        TEXT NOT NULL,
  descripcion   TEXT DEFAULT '',
  dias          INTEGER NOT NULL,
  tipo_dias     TEXT DEFAULT 'habiles',
  tipo_proceso  TEXT DEFAULT 'general',
  norma_base    TEXT DEFAULT '',
  area          TEXT DEFAULT '',
  aplicable_a   TEXT DEFAULT '',
  consecuencia  TEXT DEFAULT '',
  activo        INTEGER NOT NULL DEFAULT 1,
  verificado    INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS plantillas (
  id                 TEXT PRIMARY KEY,
  tipo               TEXT NOT NULL,
  nombre             TEXT NOT NULL,
  descripcion        TEXT DEFAULT '',
  contenido          TEXT NOT NULL,
  campos_requeridos  TEXT DEFAULT '',
  area               TEXT DEFAULT 'procedimental',
  activo             INTEGER NOT NULL DEFAULT 1,
  usuario_id         TEXT,                          -- NULL = plantilla del sistema
  fuentes_revisadas  INTEGER NOT NULL DEFAULT 0,    -- 1 = citas legales revisadas contra la fuente
  created_at         TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_plantillas_usuario ON plantillas(usuario_id);

CREATE TABLE IF NOT EXISTS prompts (
  id           TEXT PRIMARY KEY,
  categoria    TEXT NOT NULL,
  titulo       TEXT NOT NULL,
  descripcion  TEXT DEFAULT '',
  campos       TEXT DEFAULT '[]',
  prompt_base  TEXT NOT NULL,
  advertencia  TEXT DEFAULT '',
  area         TEXT DEFAULT '',
  orden        INTEGER DEFAULT 0,
  activo       INTEGER NOT NULL DEFAULT 1,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS kits_marketing (
  id          TEXT PRIMARY KEY,
  numero      INTEGER NOT NULL UNIQUE,
  categoria   TEXT NOT NULL,
  titulo      TEXT NOT NULL,
  contenido   TEXT NOT NULL,
  cta         TEXT DEFAULT '',
  disclaimer  TEXT DEFAULT '',
  activo      INTEGER NOT NULL DEFAULT 1,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
