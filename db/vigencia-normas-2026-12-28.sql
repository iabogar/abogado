-- =====================================================================
-- Cambios de vigencia propuestos (revisión preliminar del 28 dic 2026)
--
-- NO APLICAR sin revisión del abogado. Este archivo no marca nada como
-- verificado: solo actualiza vigencia y notas_vigencia.
--
-- Solo incluye artículos con fuente oficial encontrada en la revisión.
-- Todo lo demás queda como está (desconocida).
--
-- Orden:
--   1. Corre el SELECT de vista previa. Si devuelve 0 filas para algún
--      alias, el alias de la tabla no coincide con el catálogo y hay que
--      corregirlo antes de aplicar.
--   2. Revisa las filas que aparecen.
--   3. Aplica los UPDATE (en Turso, con npm run estado:base después).
-- =====================================================================

-- 1. Vista previa (no modifica nada)
SELECT alias, articulo, vigencia, notas_vigencia
FROM normas
WHERE (alias = 'CST'   AND articulo IN ('3', '4', '46', '47', '115'))
   OR (alias = 'CPACA' AND articulo IN ('5', '47'))
   OR (alias = 'CPEN'  AND articulo IN ('162', '188d'))
   OR (alias = 'L1098' AND articulo IN ('52', '56', '99', '100'))
   OR (alias = 'D2591' AND articulo = '12')
   OR (alias = 'L1755' AND articulo = '13')
ORDER BY alias, articulo;

-- 2. Cambios propuestos

-- Código Sustantivo del Trabajo: reforma laboral Ley 2466 de 2025.
UPDATE normas
SET vigencia = 'modificado',
    notas_vigencia = 'Modificado por la Ley 2466 de 2025 (reforma laboral)'
WHERE alias = 'CST' AND articulo IN ('3', '4', '46', '47', '115');

-- CPACA: reforma de la Ley 2080 de 2021.
UPDATE normas
SET vigencia = 'modificado',
    notas_vigencia = 'Modificado por la Ley 2080 de 2021'
WHERE alias = 'CPACA' AND articulo IN ('5', '47');

-- Código Penal: Ley 2590 de 2026 modifica los arts. 162 y 188D.
UPDATE normas
SET vigencia = 'modificado',
    notas_vigencia = 'Modificado por la Ley 2590 de 2026'
WHERE alias = 'CPEN' AND articulo IN ('162', '188d');

-- Código de la Infancia y la Adolescencia: Ley 1878 de 2018.
UPDATE normas
SET vigencia = 'modificado',
    notas_vigencia = 'Modificado por la Ley 1878 de 2018'
WHERE alias = 'L1098' AND articulo IN ('52', '56', '99', '100');

-- Decreto 2591 de 1991, art. 12: declarado inexequible (texto de la fuente).
UPDATE normas
SET vigencia = 'inexequible',
    notas_vigencia = 'Declarado inexequible (según la fuente revisada el 28 dic 2026)'
WHERE alias = 'D2591' AND articulo = '12';

-- Ley 1755 de 2015, art. 13: vigente, exequible condicionalmente.
UPDATE normas
SET vigencia = 'vigente',
    notas_vigencia = 'Exequible condicionalmente (C-951 de 2014)'
WHERE alias = 'L1755' AND articulo = '13';

-- Pendientes, NO incluidos aquí (sin fuente de artículo confirmada):
--   CGP, CP, CPP (art. 324), Ley 393 (arts. 2 y 9, inexequibilidades parciales),
--   Leyes 2627 y 2590 de 2026 (no están en el catálogo; ver el documento de revisión).
