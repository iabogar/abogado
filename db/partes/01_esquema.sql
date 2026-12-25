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
