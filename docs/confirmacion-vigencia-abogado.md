# Confirmación de vigencia por el abogado — lista de trabajo

**Estado: pendiente de revisión jurídica.** Este documento no confirma nada por sí mismo. Solo el abogado puede confirmar la vigencia de un artículo, comparándolo con la fuente oficial.

## Qué cambia en la aplicación

- Una plantilla que cita una norma **vigente** o **modificada** solo se puede certificar si esa fila de `normas` tiene `vigencia_confirmada = 1`.
- Por defecto todas las filas valen `0` (10.255 filas al 29-dic-2026). Hasta que se confirmen, las plantillas que citen esas normas quedan bloqueadas para certificar.
- `derogado`, `inexequible`, `desconocida` o vacía siguen bloqueando siempre, aunque se confirmen.

## Orden de revisión

Basado en `docs/revision-articulos-prioritarios.md`. Revisar en este orden:

1. **Confirmar primero la norma** en los casos marcados (L1755, D2591, L393): el número del artículo puede corresponder a la Constitución y no a la ley.
2. **CST arts. 64 y 65** (los más citados). La Ley 2466 de 2025 no se verificó sobre estos dos artículos.
3. **CGP arts. 318, 373** y después el resto de la lista.
4. **L1098 art. 44**.
5. **CP** (56 citas, revisar después de separar las citas constitucionales).
6. **CPACA arts. 84, 136, 142**, **CPEN art. 83**, **CPP** (confirmar si aparece con otro nombre).

## Consultas

Ver las filas de una norma y su estado actual:

```sql
SELECT alias, articulo, vigencia, vigencia_confirmada, notas_vigencia
FROM normas
WHERE alias = 'CGP' AND articulo IN ('318', '373')
ORDER BY articulo;
```

Confirmar un artículo, solo después de revisar la fuente oficial:

```sql
UPDATE normas
SET vigencia_confirmada = 1, updated_at = datetime('now')
WHERE alias = 'CGP' AND articulo = '318';
```

Revertir una confirmación (por ejemplo, si la norma cambió):

```sql
UPDATE normas
SET vigencia_confirmada = 0
WHERE alias = 'CGP' AND articulo = '318';
```

Nota: si una carga posterior cambia la `vigencia` de la norma, la confirmación se reinicia sola a `0`.

## Antes de confirmar

- Confirmar el texto vigente en la fuente oficial, no en la base.
- Confirmar que la plantilla cita el artículo correcto.
- La confirmación de vigencia (`vigencia_confirmada`) es distinta de la verificación de la plantilla (`verificado`). Esta última sigue siendo una decisión aparte del abogado.
