-- =====================================================================
-- Migración: columna vigencia_confirmada en normas
--
-- Ejecutar UNA SOLA VEZ en la base de Turso. CREATE TABLE IF NOT EXISTS no
-- agrega columnas a una tabla que ya existe, por eso hace falta este ALTER.
--
-- Todas las normas empiezan con vigencia_confirmada = 0 (no confirmada).
-- Con 0, la certificación de plantillas no acepta la vigencia de esa norma.
-- =====================================================================

ALTER TABLE normas ADD COLUMN vigencia_confirmada INTEGER NOT NULL DEFAULT 0;

-- =====================================================================
-- Confirmación por el abogado (NO ejecutar automáticamente)
--
-- Solo después de revisar la vigencia del artículo o norma contra la
-- fuente oficial. Ejemplo para un artículo:
--
--   UPDATE normas SET vigencia_confirmada = 1
--   WHERE alias = 'CST' AND articulo = '47';
--
-- Para revertir una confirmación:
--
--   UPDATE normas SET vigencia_confirmada = 0
--   WHERE alias = 'CST' AND articulo = '47';
-- =====================================================================
