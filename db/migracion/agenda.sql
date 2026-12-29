-- =====================================================================
-- AGENDA JURÍDICA · Calendario, plazos procesales, equipo, tiempo y reservas
-- Migración idempotente. Ejecutar con npm run db:init -- --migracion o
-- aplicando este archivo directamente sobre Turso.
-- =====================================================================

CREATE TABLE IF NOT EXISTS agenda_config (
  abogado_id            TEXT PRIMARY KEY REFERENCES abogados(id) ON DELETE CASCADE,
  firma_nombre          TEXT DEFAULT '',
  jurisdiccion          TEXT DEFAULT 'Colombia',
  horario_inicio        TEXT DEFAULT '08:00',
  horario_fin           TEXT DEFAULT '18:00',
  dias_laborables       TEXT DEFAULT '[1,2,3,4,5]',
  vacancia_activa       INTEGER NOT NULL DEFAULT 1,
  vacancia_inicio       TEXT DEFAULT '12-20',
  vacancia_fin          TEXT DEFAULT '01-10',
  festivos_extra        TEXT DEFAULT '[]',
  canales               TEXT DEFAULT '{"push":true,"email":false,"whatsapp":false,"sms":false}',
  recordatorios_default TEXT DEFAULT '[{"minutos_antes":1440,"canal":"push"},{"minutos_antes":180,"canal":"push"}]',
  notificar_email       TEXT DEFAULT '',
  telefono_whatsapp     TEXT DEFAULT '',
  telefono_sms          TEXT DEFAULT '',
  creado_en             TEXT NOT NULL DEFAULT (datetime('now')),
  actualizado_en        TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS agenda_equipo (
  id                 TEXT PRIMARY KEY,
  abogado_id         TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  miembro_abogado_id TEXT REFERENCES abogados(id) ON DELETE SET NULL,
  nombre             TEXT NOT NULL,
  email              TEXT DEFAULT '',
  rol                TEXT NOT NULL DEFAULT 'abogado',
  permiso            TEXT NOT NULL DEFAULT 'leer',
  activo             INTEGER NOT NULL DEFAULT 1,
  creado_en          TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_agenda_equipo_abogado ON agenda_equipo(abogado_id);
CREATE INDEX IF NOT EXISTS idx_agenda_equipo_miembro ON agenda_equipo(miembro_abogado_id);

CREATE TABLE IF NOT EXISTS agenda_eventos (
  id                    TEXT PRIMARY KEY,
  abogado_id            TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  expediente_id         TEXT REFERENCES expedientes(id) ON DELETE SET NULL,
  creado_por            TEXT NOT NULL,
  titulo                TEXT NOT NULL,
  descripcion           TEXT DEFAULT '',
  tipo                  TEXT NOT NULL DEFAULT 'audiencia',
  estado                TEXT NOT NULL DEFAULT 'pendiente',
  fecha_inicio          TEXT NOT NULL,
  fecha_fin             TEXT NOT NULL,
  todo_el_dia           INTEGER NOT NULL DEFAULT 0,
  fecha_notificacion    TEXT DEFAULT '',
  dias_termino          INTEGER,
  tipo_dias             TEXT DEFAULT 'habiles_judiciales',
  vencimiento           TEXT DEFAULT '',
  responsable_id        TEXT DEFAULT '',
  responsable_nombre    TEXT DEFAULT '',
  delegado_a            TEXT DEFAULT '',
  delegado_email        TEXT DEFAULT '',
  contraparte           TEXT DEFAULT '',
  juzgado               TEXT DEFAULT '',
  radicado              TEXT DEFAULT '',
  ubicacion             TEXT DEFAULT '',
  direccion             TEXT DEFAULT '',
  enlace_virtual        TEXT DEFAULT '',
  recordatorios         TEXT DEFAULT '[]',
  color                 TEXT DEFAULT '',
  completado_por        TEXT DEFAULT '',
  completado_en         TEXT DEFAULT '',
  comprobante_adjunto_id TEXT DEFAULT '',
  nota_cierre           TEXT DEFAULT '',
  origen                TEXT DEFAULT 'manual',
  creado_en             TEXT NOT NULL DEFAULT (datetime('now')),
  actualizado_en        TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_agenda_eventos_abogado_fecha ON agenda_eventos(abogado_id, fecha_inicio);
CREATE INDEX IF NOT EXISTS idx_agenda_eventos_expediente ON agenda_eventos(expediente_id);
CREATE INDEX IF NOT EXISTS idx_agenda_eventos_responsable ON agenda_eventos(abogado_id, responsable_id);

CREATE TABLE IF NOT EXISTS agenda_adjuntos (
  id           TEXT PRIMARY KEY,
  evento_id    TEXT NOT NULL REFERENCES agenda_eventos(id) ON DELETE CASCADE,
  abogado_id   TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  nombre       TEXT NOT NULL,
  tipo_mime    TEXT DEFAULT 'application/octet-stream',
  tamano_bytes INTEGER NOT NULL DEFAULT 0,
  datos_base64 TEXT NOT NULL,
  categoria    TEXT NOT NULL DEFAULT 'adjunto',
  subido_por   TEXT DEFAULT '',
  creado_en    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_agenda_adjuntos_evento ON agenda_adjuntos(evento_id);

CREATE TABLE IF NOT EXISTS agenda_enlaces (
  id         TEXT PRIMARY KEY,
  evento_id  TEXT NOT NULL REFERENCES agenda_eventos(id) ON DELETE CASCADE,
  abogado_id TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  titulo     TEXT NOT NULL,
  url        TEXT NOT NULL,
  creado_en  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_agenda_enlaces_evento ON agenda_enlaces(evento_id);

CREATE TABLE IF NOT EXISTS agenda_tiempo (
  id                 TEXT PRIMARY KEY,
  abogado_id         TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  evento_id          TEXT REFERENCES agenda_eventos(id) ON DELETE SET NULL,
  expediente_id      TEXT REFERENCES expedientes(id) ON DELETE SET NULL,
  registrado_por     TEXT DEFAULT '',
  cliente            TEXT DEFAULT '',
  descripcion        TEXT DEFAULT '',
  fecha              TEXT NOT NULL,
  minutos            INTEGER NOT NULL DEFAULT 0,
  tarifa_hora        REAL NOT NULL DEFAULT 0,
  facturable         INTEGER NOT NULL DEFAULT 1,
  facturado          INTEGER NOT NULL DEFAULT 0,
  creado_en          TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_agenda_tiempo_abogado ON agenda_tiempo(abogado_id, fecha);

CREATE TABLE IF NOT EXISTS agenda_reservas (
  id             TEXT PRIMARY KEY,
  abogado_id     TEXT NOT NULL UNIQUE REFERENCES abogados(id) ON DELETE CASCADE,
  slug           TEXT NOT NULL UNIQUE,
  titulo         TEXT DEFAULT 'Consulta jurídica',
  descripcion    TEXT DEFAULT '',
  duracion_min   INTEGER NOT NULL DEFAULT 30,
  buffer_min     INTEGER NOT NULL DEFAULT 10,
  dias_semana    TEXT DEFAULT '[1,2,3,4,5]',
  hora_inicio    TEXT DEFAULT '08:00',
  hora_fin       TEXT DEFAULT '17:00',
  activo         INTEGER NOT NULL DEFAULT 1,
  creado_en      TEXT NOT NULL DEFAULT (datetime('now')),
  actualizado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS agenda_alerta_envios (
  id              TEXT PRIMARY KEY,
  evento_id       TEXT NOT NULL REFERENCES agenda_eventos(id) ON DELETE CASCADE,
  abogado_id      TEXT NOT NULL REFERENCES abogados(id) ON DELETE CASCADE,
  canal           TEXT NOT NULL,
  minutos_antes   INTEGER NOT NULL,
  programado_para TEXT NOT NULL,
  enviado_en      TEXT,
  estado          TEXT NOT NULL DEFAULT 'pendiente',
  detalle         TEXT DEFAULT '',
  UNIQUE (evento_id, canal, minutos_antes)
);
CREATE INDEX IF NOT EXISTS idx_agenda_alerta_evento ON agenda_alerta_envios(evento_id);
