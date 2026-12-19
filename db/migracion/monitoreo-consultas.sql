$contenido = @'
-- Monitoreo judicial: consultas por radicado, actuaciones y auditoría.
-- Solo guarda resúmenes; los datos de contacto de terceros se redactan antes de insertar.

CREATE TABLE IF NOT EXISTS monitoreo_consultas (
  id TEXT PRIMARY KEY,
  expediente_id TEXT NOT NULL,
  abogado_id TEXT NOT NULL,
  radicado TEXT NOT NULL,
  despacho TEXT DEFAULT '',
  departamento TEXT DEFAULT '',
  fecha_inicio TEXT DEFAULT '',
  ultima_actuacion TEXT DEFAULT '',
  partes TEXT DEFAULT '',
  total_actuaciones INTEGER DEFAULT 0,
  origen TEXT DEFAULT 'manual',
  consultado_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_monitoreo_consultas_expediente
  ON monitoreo_consultas (expediente_id, consultado_at);

CREATE TABLE IF NOT EXISTS monitoreo_actuaciones (
  id TEXT PRIMARY KEY,
  consulta_id TEXT NOT NULL,
  expediente_id TEXT NOT NULL,
  actuacion_externa_id TEXT NOT NULL,
  secuencia INTEGER DEFAULT 0,
  fecha TEXT DEFAULT '',
  tipo TEXT DEFAULT '',
  resumen TEXT DEFAULT '',
  UNIQUE (expediente_id, actuacion_externa_id)
);

CREATE INDEX IF NOT EXISTS idx_monitoreo_actuaciones_expediente
  ON monitoreo_actuaciones (expediente_id, fecha);

CREATE TABLE IF NOT EXISTS monitoreo_auditoria (
  id TEXT PRIMARY KEY,
  abogado_id TEXT NOT NULL,
  expediente_id TEXT NOT NULL,
  radicado TEXT DEFAULT '',
  accion TEXT NOT NULL,
  detalle TEXT DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_monitoreo_auditoria_expediente
  ON monitoreo_auditoria (expediente_id, created_at);
'@
$temporal = Join-Path $env:TEMP "monitoreo-consultas.sql"
[System.IO.File]::WriteAllText($temporal, $contenido, (New-Object System.Text.UTF8Encoding($false)))
Start-Process notepad.exe $temporal
"Listo: se abrió el Bloc de notas. Guárdalo en C:\abogado\iabogar\db\migracion\monitoreo-consultas.sql"