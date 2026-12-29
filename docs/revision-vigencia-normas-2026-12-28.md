# Revisión preliminar de vigencia de normas — 28 dic 2026

**Estado: preliminar. No verificado por abogado.** Esta revisión no marca nada como `verificado` ni cambia `vigencia` en la base de datos. La verificación final corresponde al abogado responsable.

## Alcance

- Se revisaron las 10 normas prioritarias del catálogo (CP y CST con búsqueda de segunda ronda) (`src/lib/catalogo-normas.ts`): CP, CGP, CST, CPACA, Ley 1755, Decreto 2591, Ley 393, Ley 1098, CPEN y CPP.
- Fuentes: búsqueda web sobre textos de la Secretaría del Senado, Función Pública, Cancillería (Normograma), Alcaldía de Bogotá (SISJUR) y repositorios oficiales de la Rama Judicial.
- No se revisó texto artículo por artículo. Las 29 normas del catálogo y los ~10.000 registros de la tabla `normas` siguen sin revisar.

## Resultados por norma

| Alias | Norma | Estado de vigencia (fuentes encontradas) | Observaciones para el abogado |
|---|---|---|---|
| CP | Constitución Política 1991 | Vigente, con **actos legislativos posteriores** (p. ej., el Acto Legislativo 2 de 2023 sobre el art. 138 y el Acto Legislativo 2 de 2021 sobre circunscripciones de paz). | La versión consolidada que circula con corte 2016 no incluye las reformas posteriores. Citar siempre el texto con actos legislativos a la fecha. |
| CGP | Ley 1564 de 2012 | Vigente. Las fuentes revisadas no mostraron derogatoria total. | Tiene múltiples modificaciones (Decreto 1736 de 2012 corrigió un yerro). La búsqueda no encontró el listado completo de reformas; el abogado debe revisar cada artículo citado en su versión actual. |
| CST | Código Sustantivo del Trabajo | Vigente, **modificado por la Ley 2466 de 2025** (reforma laboral), que modificó los arts. 3, 4, 46, 47 y 115 del CST. | Cualquier cita laboral debe verificarse contra el texto reformado en 2025. Art. 47 = contrato a término indefinido. |
| CPACA | Ley 1437 de 2011 | Vigente, **modificada por la Ley 2080 de 2021** (confirmado en varias fuentes). | Cualquier cita de CPACA debe verificarse contra el texto ya reformado por la Ley 2080 (p. ej., art. 5, numeral 1, y el régimen de recursos). |
| L1755 | Ley 1755 de 2015 (derecho de petición) | Vigente. Art. 13 declarado **exequible condicionalmente** (C-951 de 2014). | Art. 14, numeral 1: documentos e información en **diez (10) días** siguientes a la recepción (confirmado). Revisar la condición de exequibilidad del art. 13 antes de citarlo. |
| D2591 | Decreto 2591 de 1991 (tutela) | Vigente. Reglamentado por el Decreto 306 de 1992. | El art. 12 (efectos de la caducidad) aparece como **inexequible** en la fuente. Art. 6, numeral 1, exequible por C-018 de 1993. |
| L393 | Ley 393 de 1997 (acción de cumplimiento) | Vigente. Varios apartes con control de constitucionalidad (C-157 de 1998, C-193 de 1998, C-893 de 1999). | Algunos textos del art. 9 y del inciso 2 del art. 2 tienen pronunciamientos de la Corte. Revisar antes de citar. |
| L1098 | Ley 1098 de 2006 (Código de la Infancia y la Adolescencia) | Vigente. Modificada por la Ley 1878 de 2018 (arts. 52, 56, 99 y 100) y por la Ley 2229 de 2022, entre otras. | Las plantillas con citas a los arts. 52, 56, 99 o 100 deben usar el texto de la Ley 1878. |
| CPEN | Ley 599 de 2000 (Código Penal) | Vigente, con **múltiples modificaciones**. | Hallazgo relevante: la **Ley 2590 de 2026** modifica los arts. 162 (reclutamiento ilícito) y 188D (uso de niños, niñas y adolescentes en delitos). La **Ley 2627 de 2026** crea un nuevo tipo penal (acceso carnal a animales) y adiciona artículos, entre ellos el 339E. Revisar si alguna plantilla penal cita los arts. 162 o 188D, o si debe mencionar estas leyes. |
| CPP | Ley 906 de 2004 (Código de Procedimiento Penal) | Vigente, con múltiples modificaciones. | La Ley 2477 de 2025 modifica el art. 324 (causales 4ª y 5ª, prueba anticipada). Revisar cualquier cita al art. 324. |

## Hallazgos que requieren acción

1. **Normas 2026 que afectan materia penal.** Las leyes 2590 y 2627 de 2026 no figuran en el catálogo ni en la base. Si el abogado las considera relevantes, deben agregarse al catálogo.
2. **Citas que dependen del texto reformado.** CPACA (Ley 2080), CPEN, CPP y Ley 1098 tienen reformas que cambian el texto literal. Las plantillas deben citar la versión vigente, no el texto original de 2011, 2000, 2004 o 2006.
3. **Condicionalidades y partes inexequibles.** L1755 (art. 13), D2591 (art. 12) y L393 (arts. 2 y 9) tienen pronunciamientos de la Corte que afectan qué puede citarse.
4. **Laboral desactualizado.** La Ley 2466 de 2025 reformó el CST (arts. 3, 4, 46, 47 y 115). La lista de cambios de vigencia está en `db/vigencia-normas-2026-12-28.sql`. Las plantillas o prompts laborales que citen el texto de 1950 no son válidos sin revisión.
5. **CP sin revisar artículo por artículo.** Se identificaron los actos legislativos posteriores, pero no se confirmó qué artículos citados en la app cambiaron.

## Pendiente para el abogado

- Confirmar en cada norma los artículos realmente citados en las plantillas y prompts.
- Revisar el listado completo de modificaciones del CGP y del CPACA.
- Decidir si las leyes 2590 y 2627 de 2026 se incorporan al catálogo.
- Actualizar `vigencia` y `notas_vigencia` en la tabla `normas` solo después de esa revisión.
- Marcar `verificado = 1` únicamente por una persona contra la fuente oficial.

## Origen de los valores de vigencia en la base

- Los valores `vigencia` de la tabla `normas` que vienen del parser del Senado (`scripts/lib/parser-senado.ts`) se derivan de las notas editoriales del texto. Son **sugerencias**, no confirmaciones jurídicas.
- Los cargadores (`scripts/cargar-normas.ts` e `scripts/insertar-normas-json.ts`) escriben esa vigencia en cada carga.
- Desde este cambio, la vigencia solo cuenta para certificar una plantilla si un abogado la confirmó: la columna `normas.vigencia_confirmada` debe valer `1`. Por defecto vale `0`.
- Si una carga cambia el valor de `vigencia` de una norma, `vigencia_confirmada` vuelve a `0` automáticamente, para que la confirmación anterior no se aplique a un texto distinto.
- Confirmación por parte del abogado, una vez verificada la vigencia contra la fuente oficial:
  `UPDATE normas SET vigencia_confirmada = 1 WHERE alias = '<ALIAS>' AND articulo = '<ART>';`
- Reglas de certificación (`src/lib/vigencia-fuentes.ts`): `vigente` o `modificado` pasan solo con `vigencia_confirmada = 1`. `derogado`, `inexequible`, `desconocida` o vacía bloquean siempre.
- Las 15 filas con notas de la revisión del 28-dic-2026 quedan con `vigencia_confirmada = 0` hasta la revisión del abogado.
