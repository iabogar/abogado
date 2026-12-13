# Migración de datos de prueba (desde la base anterior)

Ejecuta estos archivos en la consola de Turso DESPUÉS de los 26 de `db/partes`, en orden:

1. `01_usuarios.sql`: 4 cuentas de prueba. Conservan sus contraseñas.
   - Las 2 cuentas con acceso beta siguen en PRO hasta su fecha de vencimiento.
   - Las cuentas que estaban en PRO por un "pago simulado" pasan a Free.
2. `02_...` y `03_expedientes_y_chat.sql`: los 2 expedientes originales, sus 4 fases
   (investigación, redacción y revisión) y los 4 mensajes de chat.

Todo usa `INSERT OR IGNORE`: ejecutar un archivo dos veces no duplica datos.

## Lo que NO se migró y por qué
- **205 códigos beta**: estuvieron publicados en el repositorio. Genera nuevos con `npm run codigos:beta`.
- **14 suscripciones y 2 pagos**: todos eran pendientes o "simulados"; ninguno fue un pago real de Wompi.
- **Tabla `users` (5 registros)**: tabla antigua que la app no usa.
- **484 normas**: no son texto literal de la ley (resúmenes y artículos mal asignados). Se cargan reales con `npm run cargar:normas`.
- **99 sentencias**: varias inventadas o con datos errados. En su lugar:
  - las 52 de la Corte Constitucional se agregaron como *candidatas* en `data/sentencias-cc.txt`;
    `npm run cargar:sentencias` las busca en la relatoría oficial y descarta las que no existan;
  - las 43 de la Corte Suprema y el Consejo de Estado quedaron en `data/sentencias-por-verificar.csv`.
    Muchas tienen números de relleno (ej. 2018-00123, SL 12345-2019). Solo las que encuentres en la
    relatoría oficial, con su URL completa, se cargan con `npm run importar:sentencias`.
