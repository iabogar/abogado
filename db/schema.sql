-- =====================================================================
-- IAbogados · Esquema de base de datos (Turso / libSQL / SQLite)
-- Ejecutar UNA vez sobre una base vacía:
--   turso db shell <nombre-db> < db/schema.sql
-- Luego cargar los datos base:
--   turso db shell <nombre-db> < db/seed.sql
-- =====================================================================

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------------
-- PLANES (fuente única de precios y límites)
-- IDs SIEMPRE en minúscula: free, pro, premium
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS planes (
  id               TEXT PRIMARY KEY,
  nombre           TEXT NOT NULL,
  descripcion      TEXT,
  precio_mensual   INTEGER NOT NULL DEFAULT 0,      -- en pesos COP
  max_expedientes  INTEGER NOT NULL DEFAULT 3,
  max_llamadas_ia  INTEGER NOT NULL DEFAULT 5,      -- consultas IA por periodo de 30 días
  max_fases_ia     INTEGER NOT NULL DEFAULT 5,
  features         TEXT,
  activo           INTEGER NOT NULL DEFAULT 1,
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- ABOGADOS (usuarios)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS abogados (
  id                    TEXT PRIMARY KEY,
  email                 TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password              TEXT NOT NULL,                 -- hash bcrypt
  nombre                TEXT NOT NULL,
  especialidad          TEXT DEFAULT '',
  tarjeta_profesional   TEXT DEFAULT '',
  tarjeta_verificada    INTEGER NOT NULL DEFAULT 0,    -- 1 = verificada manualmente contra SIRNA
  plan_id               TEXT NOT NULL DEFAULT 'free' REFERENCES planes(id),
  plan_trial            INTEGER NOT NULL DEFAULT 0,    -- 1 = acceso temporal (código beta)
  trial_ends_at         TEXT,
  beta_code             TEXT,
  fecha_expiracion      TEXT,                          -- fin del plan pagado
  periodo_inicio        TEXT NOT NULL DEFAULT (datetime('now')), -- inicio del ciclo de 30 días
  consultas_ia_usadas   INTEGER NOT NULL DEFAULT 0,    -- ÚNICO contador de IA
  expedientes_usados    INTEGER NOT NULL DEFAULT 0,
  creditos_disponibles  INTEGER NOT NULL DEFAULT 0,
  whatsapp              TEXT DEFAULT '',
  instagram             TEXT DEFAULT '',
  facebook              TEXT DEFAULT '',
  linkedin              TEXT DEFAULT '',
  tiktok                TEXT DEFAULT '',
  rol                   TEXT NOT NULL DEFAULT 'abogado', -- abogado | admin
  acepto_terminos_at    TEXT,                          -- fecha de aceptación de términos y política de datos
  intentos_fallidos     INTEGER NOT NULL DEFAULT 0,
  bloqueado_hasta       TEXT,
  created_at            TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at            TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- CÓDIGOS BETA (se generan con scripts/generar-codigos-beta.ts,
-- NUNCA se guardan en el repositorio)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS codigos_beta (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo         TEXT NOT NULL UNIQUE,
  plan_id        TEXT NOT NULL DEFAULT 'pro',       -- pro | premium
  dias_acceso    INTEGER NOT NULL DEFAULT 90,
  usos_maximos   INTEGER NOT NULL DEFAULT 1,
  usos_actuales  INTEGER NOT NULL DEFAULT 0,
  activo         INTEGER NOT NULL DEFAULT 1,
  creado_en      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS codigos_beta_canjes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo      TEXT NOT NULL,
  abogado_id  TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  canjeado_en TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (codigo, abogado_id)
);

-- ---------------------------------------------------------------------
-- PAGOS / SUSCRIPCIONES (Wompi)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS suscripciones (
  id               TEXT PRIMARY KEY,
  abogado_id       TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  plan             TEXT NOT NULL REFERENCES planes(id),
  precio_cents     INTEGER NOT NULL,
  estado           TEXT NOT NULL DEFAULT 'pendiente',  -- pendiente | activa | rechazada | anulada
  wompi_tx_id      TEXT,
  wompi_reference  TEXT UNIQUE,
  fecha_inicio     TEXT,
  fecha_fin        TEXT,
  metodo_pago      TEXT,
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at       TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_suscripciones_abogado ON suscripciones(abogado_id);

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
  area        TEXT DEFAULT '',          -- laboral | administrativo | civil | constitucional ...
  estado      TEXT NOT NULL DEFAULT 'activo',
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
  cedula_cliente TEXT DEFAULT '',       -- cédula del cliente (opcional)
  consentimiento_fecha TEXT DEFAULT ''  -- fecha en que el cliente autorizó consultar sus procesos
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

-- Gestión de Casos: atención inicial (consulta y aceptación) y cierre de expedientes.
CREATE TABLE IF NOT EXISTS atenciones_iniciales (
  id                TEXT PRIMARY KEY,
  abogado_id        TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  cliente           TEXT NOT NULL,
  cedula            TEXT DEFAULT '',
  telefono          TEXT DEFAULT '',
  email             TEXT DEFAULT '',
  materia           TEXT DEFAULT '',
  asunto            TEXT NOT NULL,
  hechos            TEXT DEFAULT '',
  conflicto_interes INTEGER NOT NULL DEFAULT 0,
  detalle_conflicto TEXT DEFAULT '',
  revision_terminos TEXT DEFAULT '',
  honorarios        TEXT DEFAULT '',
  decision          TEXT NOT NULL DEFAULT 'pendiente',
  motivo_decision   TEXT DEFAULT '',
  expediente_id     TEXT DEFAULT '',
  numero_expediente TEXT DEFAULT '',
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_atenciones_iniciales_abogado ON atenciones_iniciales(abogado_id, created_at);

CREATE TABLE IF NOT EXISTS expedientes_cierres (
  expediente_id TEXT PRIMARY KEY REFERENCES expedientes(id) ON DELETE CASCADE,
  abogado_id    TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  fecha_cierre  TEXT NOT NULL,
  resultado     TEXT NOT NULL,
  observaciones TEXT DEFAULT '',
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_expedientes_cierres_abogado ON expedientes_cierres(abogado_id);
