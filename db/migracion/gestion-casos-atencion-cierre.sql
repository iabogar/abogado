-- Gestión de Casos: atención inicial (consulta y aceptación) y cierre de expedientes.
-- Idempotente: se puede ejecutar varias veces sin perder datos.

CREATE TABLE IF NOT EXISTS atenciones_iniciales (
  id                TEXT PRIMARY KEY,
  abogado_id        TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  cliente           TEXT NOT NULL,
  cedula            TEXT DEFAULT '',
  telefono          TEXT DEFAULT '',
  email             TEXT DEFAULT '',
  materia           TEXT DEFAULT '',                -- laboral | civil | administrativo | penal | familia | constitucional | comercial | otro
  asunto            TEXT NOT NULL,
  hechos            TEXT DEFAULT '',
  conflicto_interes INTEGER NOT NULL DEFAULT 0,    -- 1 si se detectó conflicto de interés
  detalle_conflicto TEXT DEFAULT '',
  revision_terminos TEXT DEFAULT '',                -- notas de prescripción / caducidad / términos
  honorarios        TEXT DEFAULT '',                -- propuesta o acuerdo de honorarios
  decision          TEXT NOT NULL DEFAULT 'pendiente', -- pendiente | aceptada | rechazada
  motivo_decision   TEXT DEFAULT '',
  expediente_id     TEXT DEFAULT '',                -- expediente creado o vinculado al aceptar
  numero_expediente TEXT DEFAULT '',
  created_at        TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at        TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_atenciones_iniciales_abogado
  ON atenciones_iniciales(abogado_id, created_at);

CREATE TABLE IF NOT EXISTS expedientes_cierres (
  expediente_id TEXT PRIMARY KEY REFERENCES expedientes(id) ON DELETE CASCADE,
  abogado_id    TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  fecha_cierre  TEXT NOT NULL,                      -- YYYY-MM-DD
  resultado     TEXT NOT NULL,                      -- sentencia_favorable | sentencia_desfavorable | conciliacion | transaccion | desistimiento | archivo | otro
  observaciones TEXT DEFAULT '',
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_expedientes_cierres_abogado
  ON expedientes_cierres(abogado_id);
