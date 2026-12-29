-- Quién y cuándo confirmó la vigencia de una norma.
-- Ejecutar una sola vez en Turso, después de db/migracion-vigencia-confirmada.sql.

ALTER TABLE normas ADD COLUMN vigencia_confirmada_por TEXT;
ALTER TABLE normas ADD COLUMN vigencia_confirmada_at TEXT;
