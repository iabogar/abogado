-- Cédula del cliente (opcional) y fecha en que el cliente dio consentimiento para consultar sus procesos.
ALTER TABLE expedientes ADD COLUMN cedula_cliente TEXT DEFAULT '';
ALTER TABLE expedientes ADD COLUMN consentimiento_fecha TEXT DEFAULT '';