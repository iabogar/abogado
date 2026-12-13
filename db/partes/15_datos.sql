insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-003', 'demanda', 'Solicitud de pruebas', 'Para solicitar al juez que decrete pruebas en el proceso', '**SEÑOR**
**[JUEZ O MAGISTRADO]**
**[DESPACHO]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Solicitud de pruebas
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito respetuosamente se decreten las siguientes pruebas:

## PRUEBAS SOLICITADAS

1. **Documental:** [DESCRIBIR DOCUMENTO]
2. **Testimonial:** Declaración de [NOMBRE], identificado con c.c. No. [NÚMERO], quien reside en [DIRECCIÓN].
3. **Pericial:** [DESCRIBIR PERITAJE]
4. **Inspección judicial:** [DESCRIBIR]

## FUNDAMENTOS

- [Normas probatorias aplicables según el código de procedimiento]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'solicitante,proceso,pruebas', 'procedimental', '1', '2026-12-07 00:00:57', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-004', 'demanda', 'Solicitud de copias y certificaciones', 'Para solicitar copias de actuaciones o certificaciones al juzgado', '**SEÑOR**
**[JUEZ O SECRETARIO]**
**[DESPACHO]**
**[CIUDAD]**

**Referencia:** Solicitud de copias
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito respetuosamente se me expidan copias [simples/auténticas] de:

## DOCUMENTOS SOLICITADOS

1. [Describir documento 1]
2. [Describir documento 2]

## FINALIDAD

[DESCRIBIR LA FINALIDAD]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'solicitante,proceso,documentos', 'procedimental', '1', '2026-12-07 00:00:57', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-005', 'demanda', 'Conciliación extrajudicial', 'Solicitud de conciliación extrajudicial en centro de conciliación', '**SOLICITUD DE CONCILIACIÓN EXTRAJUDICIAL**

**Señores:**
**[NOMBRE DEL CENTRO DE CONCILIACIÓN]**
**[CIUDAD]**

**Solicitante:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Convocado:** [NOMBRE DE LA CONTRAPARTE]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito se cite a conciliación extrajudicial a [NOMBRE DE LA CONTRAPARTE], con el fin de llegar a un acuerdo sobre:

## PRETENSIÓN

[DESCRIBIR LA PRETENSIÓN DE MANERA CLARA]

## HECHOS

1. [Hecho 1]
2. [Hecho 2]
3. [Hecho 3]

## FUNDAMENTOS

- Ley 640 de 2001
- Ley 23 de 1991

## NOTIFICACIONES

- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Email:** [EMAIL]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'solicitante,contraparte,pretension', 'procedimental', '1', '2026-12-07 00:00:57', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-006', 'demanda', 'Memorial de traslado', 'Para solicitar el traslado de un proceso a otro despacho', '**SEÑOR**
**[JUEZ ACTUAL]**
**[DESPACHO ACTUAL]**
**[CIUDAD]**

**Referencia:** Solicitud de traslado
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito respetuosamente el traslado del proceso de la referencia al [JUZGADO/DESPACHO DESTINO], con base en los siguientes:

## MOTIVOS

1. [DESCRIBIR LOS MOTIVOS DEL TRASLADO: competencia, conexidad, etc.]

## FUNDAMENTOS

- [Normas de competencia aplicables]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'solicitante,proceso,razon_traslado', 'procedimental', '1', '2026-12-07 00:00:58', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-007', 'recurso', 'Recurso de Queja', 'Cuando se niega el recurso de apelación', '**SEÑOR**
**[JUEZ SUPERIOR]**
**[CIUDAD]**

**Referencia:** Recurso de Queja
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, interpongo **RECURSO DE QUEJA** porque el juez inferior negó el recurso de apelación interpuesto contra [AUTO/SENTENCIA] de [FECHA].

## MOTIVOS

1. El recurso de apelación fue interpuesto en tiempo y forma.
2. El juez inferior lo negó indebidamente.

## PRETENSIONES

**PRIMERA:** Conceder el recurso de apelación.
**SEGUNDA:** Elevar el expediente al superior.

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'recurrente,auto_nega_apelacion', 'procedimental', '1', '2026-12-07 00:19:12', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('recurso-001', 'recurso', 'Recurso de Reposición', 'Plantilla para recurso de reposición contra providencias judiciales', '**SEÑOR**
**[JUEZ O MAGISTRADO]**
**[DESPACHO JUDICIAL]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Recurso de Reposición
**Radicado:** [NÚMERO DE RADICADO]
**Recurre:** [NOMBRE COMPLETO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, actuando en calidad de [CALIDAD PROCESAL] dentro del proceso de la referencia, por medio del presente escrito y dentro del término legal establecido, interpongo **RECURSO DE REPOSICIÓN** contra el [AUTO/AUTO DE FECHA] proferido por su despacho el [FECHA DEL AUTO], con el fin de que sea revocado y se tome la decisión que solicito, con base en los siguientes:

## MOTIVOS DE INCONFORMIDAD

Considero que el auto recurrido debe ser revocado por las siguientes razones:

**PRIMERA:** [Exponer la primera razón de inconformidad con argumentos de hecho y de derecho]

**SEGUNDA:** [Exponer la segunda razón]

**TERCERA:** [Exponer la tercera razón]

## PRETENSIONES DEL RECURSO

Con base en lo expuesto, solicito al Señor [JUEZ/MAGISTRADO]:

**PRIMERA:** Tener por interpuesto en tiempo y forma el presente recurso de reposición.

**SEGUNDA:** Revocar el auto de [FECHA] proferido dentro del proceso de la referencia.

**TERCERA:** En su lugar, adoptar la siguiente decisión: [DESCRIBIR LA DECISIÓN SOLICITADA].

**CUARTA:** Decretar las pruebas que considere pertinentes para resolver el recurso.

## FUNDAMENTOS DE DERECHO

- Artículo 31 de la Constitución Política (doble instancia)
- Artículo 309 del Código General del Proceso
- [Normas específicas aplicables al caso]

## PRUEBAS

Solicito se tengan en cuenta las siguientes pruebas:
1. [Prueba 1]
2. [Prueba 2]

## ANEXOS

1. [Documentos soporte]

## NOTIFICACIONES

Recibiré notificaciones en:
- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]
[T.P. No. si es apoderado]', 'recurrente,auto_recurre,razones', 'procedimental', '1', '2026-12-06 23:23:36', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('tutela-001', 'tutela', 'Acción de Tutela Estándar', 'Plantilla base para acción de tutela por vulneración de derechos fundamentales', '**SEÑOR**
**JUEZ CONSTITUCIONAL**
**[CIUDAD]**

**Referencia:** Acción de Tutela
**Accionante:** [NOMBRE COMPLETO], identificado con c.c. No. [NÚMERO]
**Accionado:** [ENTIDAD/PERSONA]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]** expedida en [LUGAR], en ejercicio del derecho constitucional de acción de tutela consagrado en el artículo 86 de la Constitución Política y regulado por el Decreto 2591 de 1991, acudo ante su despacho para interponer **ACCIÓN DE TUTELA** en contra de **[ACCIONADO]**, con el fin de que se protejan mis derechos fundamentales a **[DERECHO VULNERADO]**, los cuales han sido vulnerados por la entidad accionada, con base en los siguientes:

## HECHOS

1. [Describir hecho 1 con fecha y detalles]
2. [Describir hecho 2]
3. [Describir hecho 3]
4. [Continuar con los hechos relevantes]

## DERECHOS VULNERADOS

Considero que la entidad accionada ha vulnerado mis derechos fundamentales a:
- **[DERECHO 1]** (artículo [NÚMERO] de la Constitución Política)
- **[DERECHO 2]** (artículo [NÚMERO] de la Constitución Política)

## PRETENSIONES

Con base en lo expuesto, solicito al Señor Juez Constitucional:

**PRIMERA:** Ordenar a **[ACCIONADO]** la protección inmediata de mis derechos fundamentales a [DERECHOS].

**SEGUNDA:** Ordenar a **[ACCIONADO]** que en el término de 48 horas proceda a [ACCIÓN ESPECÍFICA].

**TERCERA:** Decretar las pruebas que considere pertinentes.

## FUNDAMENTOS DE DERECHO

Invoco como fundamentos de derecho:
- Artículo 86 de la Constitución Política
- Decreto 2591 de 1991
- [Normas aplicables al caso]

## ANEXOS

1. [Documento 1]
2. [Documento 2]
3. Copia de mi cédula de ciudadanía

## NOTIFICACIONES

Recibiré notificaciones en:
- **Dirección:** [DIRECCIÓN COMPLETA]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

El accionado será notificado en:
- **Dirección:** [DIRECCIÓN DEL ACCIONADO]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO] de [LUGAR]', 'accionante,accionado,derecho_vulnerado,hechos', 'constitucional', '1', '2026-12-06 23:23:35', null);
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-001', 'calculadoras', 'Calculadora de Intereses Moratorios Civiles', 'Calcula intereses moratorios civiles con verificación de tasa de usura', '[{"key":"capital_adeudado","label":"Capital adeudado","obligatorio":true},{"key":"fecha_mora","label":"Fecha de constitución en mora","obligatorio":true},{"key":"fecha_corte","label":"Fecha de corte para el cálculo","obligatorio":true},{"key":"tasa_interes","label":"Tasa de interés pactada o legal aplicable","obligatorio":true}]', 'Actúa como abogado civilista especializado en liquidación de obligaciones colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Capital adeudado: {{capital_adeudado}}
- Fecha de constitución en mora: {{fecha_mora}}
- Fecha de corte para el cálculo: {{fecha_corte}}
- Tasa de interés pactada o legal aplicable: {{tasa_interes}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Civil, arts. 1608 y 1617 (interés legal civil del 6% anual salvo pacto distinto) y límites de la tasa de usura fijados por la Superintendencia Financiera.

CRITERIOS EXPERTOS DE LA RAMA (CÁLCULOS):
1. Expón la fórmula y las variables con su fuente y fecha (salario mínimo, IPC, UVT, tasas certificadas).
2. Presenta el cálculo paso a paso en tabla y verifica el resultado con un segundo método.

LISTA DE CONTROL TÉCNICO (aplícala internamente y refleja el resultado en el texto):
1. Variables, fuentes y fecha de cada índice o tasa.
2. Fórmula explícita y cálculo paso a paso en tabla.
3. Verificación cruzada con un segundo método y análisis de sensibilidad.
4. Advertencia de confirmar valores oficiales vigentes.

PROTOCOLO DE TRABAJO:
1. Si falta información esencial, hazme hasta 5 preguntas y espera mi respuesta; si no, continúa.
2. Elabora el resultado completo y verifícalo contra la lista de control antes de entregarlo.

TAREA ESPECÍFICA:
1. Calcular el número exacto de días de mora entre la fecha de constitución en mora y la fecha de corte
2. Aplicar la tasa pactada o, en su defecto, el interés legal civil
3. Verificar que la tasa aplicada no exceda el límite de usura vigente
4. Generar tabla día a día o mes a mes con capital, interés causado y saldo acumulado

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (capital, tasa, fechas)
2. Tabla de liquidación (período, interés, saldo)
3. Total de intereses causados
4. Advertencia sobre el límite de usura

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con exactitud en las fechas.', 'Verifica la tasa de usura certificada vigente en la fecha de cálculo; un interés que la exceda puede ser reducido de oficio por el juez.', 'calculadoras', '1', '1', '2026-12-07 03:08:55');
