# Base de datos por partes (para la consola web de Turso)

La consola web de Turso no acepta textos muy largos. Por eso el esquema y los
datos base están divididos en 26 archivos de máximo ~15 KB.

Ejecuta los archivos **en orden** (01, 02, 03… 26): abre cada uno, copia todo su
contenido, pégalo en la consola SQL de Turso y ejecútalo antes de pasar al siguiente.

- 01 a 03: crean las tablas, índices y la búsqueda de texto completo.
- 04 a 26: cargan planes, glosario (89), términos procesales (65, inactivos), plantillas (61), prompts (24) y kits de marketing (102).

Si un archivo da error, NO sigas con el siguiente: copia el mensaje de error y revisamos.

Alternativa sin copiar y pegar: con `.env.local` configurado, `npm run db:init`
carga estas mismas partes una por una desde tu PC.

Para comprobar al final, ejecuta en la consola:
    SELECT COUNT(*) FROM plantillas;   -- debe dar 61
    SELECT COUNT(*) FROM planes;       -- debe dar 3
