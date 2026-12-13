insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('8f5cc06c-c3f0-411c-9dec-a0f44f91d62f', 'conciliacion', 'Solicitud de conciliación prejudicial', 'Solicitud de conciliación prejudicial como requisito de procedibilidad antes de iniciar un proceso judicial.', '**SEÑORES**
**[CENTRO_DE_CONCILIACIÓN]**
**[CIUDAD]**

**Asunto:** Solicitud de Conciliación Prejudicial
**Solicitante:** [NOMBRE_DEL_SOLICITANTE]
**Convocado:** [NOMBRE_DEL_CONVOCADO]

Yo, **[NOMBRE_DEL_SOLICITANTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, solicito se cite a conciliación prejudicial a **[NOMBRE_DEL_CONVOCADO]**, con el fin de resolver el conflicto relacionado con **[DESCRIPCIÓN_DEL_CONFLICTO]**.

### HECHOS

**[DESCRIPCIÓN_DE_LOS_HECHOS]**

### PRETENSIÓN

**[PRETENSIÓN_QUE_SE_BUSCA]**

### ANEXOS

1. Copia de cédula de ciudadanía.
2. Documentos soporte.

Agradezco citar al convocado dentro del término legal.

Atentamente,

**[NOMBRE_DEL_SOLICITANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**
Dirección: **[DIRECCIÓN]**
Teléfono: **[TELÉFONO]**', 'CENTRO_DE_CONCILIACIÓN,CIUDAD,NOMBRE_DEL_SOLICITANTE,NÚMERO_DE_CÉDULA,NOMBRE_DEL_CONVOCADO,DESCRIPCIÓN_DEL_CONFLICTO,PRETENSIÓN_QUE_SE_BUSCA,DIRECCIÓN,TELÉFONO', 'procedimental', '1', '2026-12-09 21:06:07', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('95840f35-330f-40ad-bb19-42e6c80dbb08', 'recurso', 'Recurso de apelación', 'Recurso de apelación contra sentencias de primera instancia para que el superior jerárquico revise la decisión.', '**SEÑOR**
**[JUZGADO_DE_PRIMERA_INSTANCIA]**
**[CIUDAD]**

**Referencia:** Recurso de Apelación
**Radicado:** [NÚMERO_DE_RADICADO]
**Sentencia recurrida:** [FECHA_DE_LA_SENTENCIA]

Yo, **[NOMBRE_DEL_APELANTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, actuando como **[CALIDAD]** dentro del proceso de la referencia, respetuosamente interpongo **RECURSO DE APELACIÓN** contra la sentencia proferida el **[FECHA_DE_LA_SENTENCIA]**, con base en los siguientes:

### AGRAVIOS

**[ARGUMENTOS_JURÍDICOS_Y_FÁCTICOS]**

### FUNDAMENTOS DE DERECHO

**[NORMAS_Y_JURISPRUDENCIA_APLICABLE]**

### PRETENSIÓN

Solicito al superior jerárquico revoque/modifique la sentencia recurrida y en su lugar se **[DECISIÓN_SOLICITADA]**.

Atentamente,

**[NOMBRE_DEL_APELANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**', 'JUZGADO_DE_PRIMERA_INSTANCIA,CIUDAD,NÚMERO_DE_RADICADO,FECHA_DE_LA_SENTENCIA,NOMBRE_DEL_APELANTE,NÚMERO_DE_CÉDULA,CALIDAD,ARGUMENTOS_JURÍDICOS_Y_FÁCTICOS,NORMAS_Y_JURISPRUDENCIA_APLICABLE,DECISIÓN_SOLICITADA', 'procedimental', '1', '2026-12-09 21:06:06', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('9f1fc05f-f783-474b-8e7f-d13a63876636', 'contrato', 'Contrato de prestación de servicios', 'Contrato de prestación de servicios profesionales sin subordinación laboral.', '**CONTRATO DE PRESTACIÓN DE SERVICIOS**

Entre los suscritos:

**CONTRATANTE:** [NOMBRE_DEL_CONTRATANTE], identificado con NIT/C.C. No. **[NÚMERO]**.

**CONTRATISTA:** [NOMBRE_DEL_CONTRATISTA], identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**.

Hemos celebrado el presente **CONTRATO DE PRESTACIÓN DE SERVICIOS** regido por el **Código de Comercio** y las siguientes:

### CLÁUSULAS

**PRIMERA - OBJETO:** El contratista se obliga a prestar los servicios de **[DESCRIPCIÓN_DE_LOS_SERVICIOS]**.

**SEGUNDA - VALOR:** El valor del contrato es de **[MONTO]** pesos.

**TERCERA - FORMA DE PAGO:** El pago se realizará **[FORMA_DE_PAGO]**.

**CUARTA - DURACIÓN:** El contrato tendrá una duración de **[MESES]** meses, contados a partir del **[FECHA_DE_INICIO]**.

**QUINTA - INDEPENDENCIA:** El contratista actuará con autonomía técnica y directiva, sin subordinación laboral.

**SEXTA - CONFIDENCIALIDAD:** El contratista se obliga a mantener confidencialidad sobre la información del contratante.

En constancia, firmamos en **[CIUDAD]** a los **[DÍA]** días del mes de **[MES]** de **[AÑO]**.

**CONTRATANTE:** ___________________
**CONTRATISTA:** ___________________', 'NOMBRE_DEL_CONTRATANTE,NÚMERO,NOMBRE_DEL_CONTRATISTA,NÚMERO_DE_CÉDULA,DESCRIPCIÓN_DE_LOS_SERVICIOS,MONTO,FORMA_DE_PAGO,MESES,FECHA_DE_INICIO,CIUDAD,DÍA,MES,AÑO', 'civil', '1', '2026-12-09 21:06:07', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('a92ce40e-4d13-4207-bb8d-f23b2ebe4cd2', 'recurso', 'Recurso de reposición', 'Recurso de reposición contra autos que no son apelables, para que el mismo juez revoque o modifique su decisión.', '**SEÑOR**
**[JUZGADO]**
**[CIUDAD]**

**Referencia:** Recurso de Reposición
**Radicado:** [NÚMERO_DE_RADICADO]
**Auto recurrido:** [FECHA_DEL_AUTO]

Yo, **[NOMBRE_DEL_RECURRENTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, actuando como **[CALIDAD]** dentro del proceso de la referencia, respetuosamente interpongo **RECURSO DE REPOSICIÓN** contra el auto proferido el **[FECHA_DEL_AUTO]**, con base en los siguientes:

### MOTIVOS DE IMPUGNACIÓN

**[ARGUMENTOS_JURÍDICOS_Y_FÁCTICOS]**

### FUNDAMENTOS DE DERECHO

**[NORMAS_Y_JURISPRUDENCIA_APLICABLE]**

### PRETENSIÓN

Solicito se revoque/modifique el auto recurrido y en su lugar se **[DECISIÓN_SOLICITADA]**.

Atentamente,

**[NOMBRE_DEL_RECURRENTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**', 'JUZGADO,CIUDAD,NÚMERO_DE_RADICADO,FECHA_DEL_AUTO,NOMBRE_DEL_RECURRENTE,NÚMERO_DE_CÉDULA,CALIDAD,ARGUMENTOS_JURÍDICOS_Y_FÁCTICOS,NORMAS_Y_JURISPRUDENCIA_APLICABLE,DECISIÓN_SOLICITADA', 'procedimental', '1', '2026-12-09 21:06:06', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('adm-001', 'derecho_peticion', 'Derecho de Petición - Solicitud de información', 'Para solicitar información específica a una entidad pública', '**[CIUDAD], [FECHA]**

**Señores:**
**[NOMBRE DE LA ENTIDAD PÚBLICA]**
**[DIRECCIÓN]**
**[CIUDAD]**

**Referencia:** Derecho de Petición - Solicitud de información (art. 23 C.P., Ley 1755 de 2015)
**Peticionario:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, en ejercicio del derecho fundamental de petición, solicito respetuosamente se me proporcione la siguiente información:

## INFORMACIÓN SOLICITADA

1. [Describir con precisión la información solicitada]
2. [Segundo ítem de información]
3. [Tercer ítem de información]

## FUNDAMENTOS

- Artículo 23 de la Constitución Política
- Artículo 5 y 21 de la Ley 1755 de 2015
- Artículo 13 de la Ley 1712 de 2014 (Transparencia y derecho de acceso a la información pública)

## TÉRMINO LEGAL

Conforme al artículo 14 de la Ley 1755 de 2015, la entidad debe responder dentro de los **quince (15) días hábiles** siguientes a la recepción de esta petición.

## NOTIFICACIONES

- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'peticionario,entidad,informacion_solicitada', 'administrativo', '1', '2026-12-07 00:00:51', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('adm-002', 'derecho_peticion', 'Derecho de Petición - Solicitud de copias de documentos', 'Para solicitar copias de documentos en poder de una entidad pública', '**[CIUDAD], [FECHA]**

**Señores:**
**[NOMBRE DE LA ENTIDAD]**
**[DIRECCIÓN]**

**Referencia:** Derecho de Petición - Solicitud de copias de documentos
**Peticionario:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito respetuosamente se me expidan copias [simples/auténticas] de los siguientes documentos:

## DOCUMENTOS SOLICITADOS

1. [Describir documento 1 con detalles: número, fecha, objeto]
2. [Describir documento 2]
3. [Describir documento 3]

## FINALIDAD

Las copias solicitadas son necesarias para [DESCRIBIR LA FINALIDAD: ejercicio del derecho de defensa, trámite administrativo, etc.].

## FUNDAMENTOS

- Artículo 23 de la Constitución Política
- Ley 1755 de 2015
- Ley 1712 de 2014 (Transparencia)

## NOTIFICACIONES

- **Correo electrónico:** [EMAIL]
- **Dirección:** [DIRECCIÓN]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'peticionario,entidad,documentos_solicitados', 'administrativo', '1', '2026-12-07 00:00:51', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('adm-003', 'recurso', 'Recurso de Apelación', 'Recurso de apelación contra providencias de primera instancia', '**SEÑOR**
**[JUEZ O FUNCIONARIO QUE PROFIRIÓ EL AUTO]**
**[DESPACHO]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Recurso de Apelación
**Radicado:** [NÚMERO]
**Recurre:** [NOMBRE COMPLETO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, actuando en calidad de [CALIDAD PROCESAL], dentro del término legal, interpongo **RECURSO DE APELACIÓN** contra el [AUTO/SENTENCIA] de [FECHA], con base en los siguientes:

## MOTIVOS DE APELACIÓN

**PRIMERO:** [Primer motivo con argumentos de hecho y de derecho]

**SEGUNDO:** [Segundo motivo]

**TERCERO:** [Tercer motivo]

## PRETENSIONES

**PRIMERA:** Tener por interpuesto el recurso en tiempo y forma.

**SEGUNDA:** Conceder el recurso en el efecto [devolutivo/suspensivo].

**TERCERA:** Elevar el expediente al superior jerárquico para que revoque la decisión recurrida.

## FUNDAMENTOS DE DERECHO

- Artículo 31 de la Constitución Política
- [Normas del código aplicable según la jurisdicción]

## NOTIFICACIONES

- **Dirección:** [DIRECCIÓN]
- **Email:** [EMAIL]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'recurrente,auto_recurre,razones', 'administrativo', '1', '2026-12-07 00:00:51', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('adm-004', 'demanda', 'Acción de Nulidad y Restablecimiento del Derecho', 'Contra actos administrativos que vulneran derechos particulares', '**SEÑOR**
**TRIBUNAL ADMINISTRATIVO DE [DEPARTAMENTO]**
**SECCIÓN [NÚMERO]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Acción de Nulidad y Restablecimiento del Derecho
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DE LA ENTIDAD PÚBLICA]
**Acto demandado:** [RESOLUCIÓN/ACTO] No. [NÚMERO] de [FECHA]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, por medio del apoderado judicial [NOMBRE], T.P. No. [NÚMERO], presento **ACCIÓN DE NULIDAD Y RESTABLECIMIENTO DEL DERECHO** contra el acto administrativo de la referencia, con base en los siguientes:

## HECHOS

1. [Hecho 1]
2. [Hecho 2]
3. [Hecho 3]

## PRETENSIONES

**PRIMERA:** Declarar la nulidad del [ACTO] No. [NÚMERO] de [FECHA] proferido por [ENTIDAD].

**SEGUNDA:** Como consecuencia de la nulidad, restablecer el derecho del demandante [DESCRIBIR].

**TERCERA:** Condenar a la demandada al pago de perjuicios materiales y morales.

## FUNDAMENTOS DE DERECHO

- Artículo 84 de la Constitución Política
- Artículos 138 y siguientes del CPACA (Ley 1437 de 2011)
- [Normas específicas]

## PRUEBAS

1. [Pruebas documentales]
2. [Pruebas testimoniales]
3. [Pruebas periciales]

Atentamente,

**[NOMBRE DEL APODERADO]**
T.P. No. [NÚMERO]', 'demandante,entidad,acto_demandado', 'administrativo', '1', '2026-12-07 00:00:52', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('adm-005', 'demanda', 'Acción de Reparación Directa', 'Para obtener reparación por daños causados por la administración pública', '**SEÑOR**
**TRIBUNAL ADMINISTRATIVO DE [DEPARTAMENTO]**
**SECCIÓN [NÚMERO]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Acción de Reparación Directa
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DE LA ENTIDAD PÚBLICA]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, por medio de apoderado judicial, presento **ACCIÓN DE REPARACIÓN DIRECTA** contra [ENTIDAD], con base en los siguientes:

## HECHOS

1. [Describir el hecho dañoso]
2. [Describir el daño sufrido]
3. [Nexo causal entre la acción/omisión y el daño]

## DAÑOS SUFRIDOS

- **Daño emergente:** $[MONTO]
- **Lucro cesante:** $[MONTO]
- **Perjuicios morales:** $[MONTO]

## PRETENSIONES

**PRIMERA:** Declarar la responsabilidad patrimonial de [ENTIDAD].

**SEGUNDA:** Condenar al pago de $[TOTAL] por concepto de daños materiales y morales.

## FUNDAMENTOS DE DERECHO

- Artículo 90 de la Constitución Política
- Ley 270 de 1996
- [Jurisprudencia aplicable]

Atentamente,

**[NOMBRE DEL APODERADO]**
T.P. No. [NÚMERO]', 'demandante,entidad,daño_sufrido', 'administrativo', '1', '2026-12-07 00:00:52', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('adm-006', 'derecho_peticion', 'Queja ante Procuraduría General de la Nación', 'Para presentar queja disciplinaria contra un servidor público', '**[CIUDAD], [FECHA]**

**Señores:**
**PROCURADURÍA GENERAL DE LA NACIÓN**
**[DIRECCIÓN]**

**Referencia:** Queja disciplinaria
**Quejoso:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Servidor público quejado:** [NOMBRE Y CARGO]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento queja disciplinaria contra **[NOMBRE DEL SERVIDOR PÚBLICO]**, quien se desempeña como [CARGO] en [ENTIDAD], con base en los siguientes:

## HECHOS

1. [Describir hecho 1]
2. [Describir hecho 2]
3. [Describir hecho 3]

## FUNDAMENTOS

- Código General Disciplinario (Ley 1952 de 2019, modificada por Ley 2094 de 2021)
- Artículo 277 de la Constitución Política

## PRETENSIÓN

Solicito se abra investigación disciplinaria contra el servidor público mencionado.

## ANEXOS

1. Copia de cédula
2. Pruebas documentales
3. [Otros documentos]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'quejoso,servidor_publico,hechos', 'administrativo', '1', '2026-12-07 00:00:52', null);
