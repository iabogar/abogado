insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('com-002', 'poder', 'Poder para proceso comercial', 'Poder para apoderar abogado en proceso comercial', '**PODER ESPECIAL - PROCESO COMERCIAL**

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, en mi calidad de [demandante/demandado], confiero **PODER ESPECIAL** al abogado **[NOMBRE DEL APODERADO]**, T.P. No. [NÚMERO].

## PROCESO

- **Radicado:** [NÚMERO]
- **Juzgado:** [JUZGADO]

## FACULTADES

1. Representarme en todas las actuaciones
2. Interponer recursos
3. Conciliar y transigir
4. Recibir pagos

**[NOMBRE DEL PODERDANTE]**
C.C. No. [NÚMERO]

**Acepto:**
**[NOMBRE DEL APODERADO]**
T.P. No. [NÚMERO]', 'poderdante,apoderado,proceso', 'comercial', '1', '2026-12-07 00:00:56', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('com-003', 'derecho_peticion', 'Carta de cobro prejurídica', 'Último requerimiento de pago antes de iniciar proceso judicial', '**[CIUDAD], [FECHA]**

**Señores:**
**[NOMBRE DEL DEUDOR]**
**[DIRECCIÓN]**

**Referencia:** Último requerimiento de pago - Cobro prejurídico
**Obligación:** [DESCRIPCIÓN DE LA OBLIGACIÓN]
**Monto adeudado:** $[MONTO]

De manera respetuosa, me dirijo a usted para requerirle el pago de la obligación descrita en la referencia, la cual se encuentra vencida desde el [FECHA DE VENCIMIENTO].

## DETALLE DE LA OBLIGACIÓN

- **Concepto:** [DESCRIPCIÓN]
- **Valor original:** $[MONTO]
- **Intereses:** $[MONTO]
- **Total adeudado:** $[TOTAL]

## TÉRMINO

Le concedo un término de **ocho (8) días** para realizar el pago total de la obligación. De no recibir respuesta, iniciaré las acciones legales correspondientes, lo cual generará costas e intereses adicionales a su cargo.

## DATOS PARA EL PAGO

- **Banco:** [BANCO]
- **Cuenta:** [NÚMERO]
- **A nombre de:** [NOMBRE]

Atentamente,

**[NOMBRE DEL ACREEDOR]**
C.C. No. [NÚMERO]
Tel: [TELÉFONO]', 'acreedor,deudor,obligacion,monto', 'comercial', '1', '2026-12-07 00:00:57', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('const-001', 'tutela', 'Tutela contra EPS por negación de servicios de salud', 'Acción de tutela cuando una EPS niega, demora o suspende servicios médicos, medicamentos o tratamientos', '**SEÑOR**
**JUEZ CONSTITUCIONAL**
**[CIUDAD]**

**Referencia:** Acción de Tutela - Negación de servicios de salud
**Accionante:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Accionada:** [NOMBRE DE LA EPS]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, en ejercicio del derecho de acción de tutela (art. 86 C.P. y Decreto 2591 de 1991), interpongo tutela contra **[NOMBRE DE LA EPS]** por la vulneración de mis derechos fundamentales a la **salud, vida digna e integridad personal**, con base en los siguientes:

## HECHOS

1. Me encuentro afiliado a la EPS [NOMBRE] bajo el régimen [contributivo/subsidiado] con número de afiliación [NÚMERO].

2. Padezco la enfermedad de [DIAGNÓSTICO], diagnosticada el [FECHA] por el Dr. [NOMBRE], según historia clínica adjunta.

3. El médico tratante ordenó el tratamiento/medicamento/procedimiento [DESCRIPCIÓN], necesario para mi salud y vida.

4. La EPS [NOMBRE] negó/demora/suspendió dicho tratamiento mediante [RESOLUCIÓN/COMUNICACIÓN] del [FECHA], con la justificación de [MOTIVO].

5. Esta negativa pone en grave riesgo mi salud, integridad personal y, en algunos casos, mi vida.

## DERECHOS VULNERADOS

- **Derecho a la salud** (art. 49 C.P., Ley 100 de 1993, Ley Estatutaria 1751 de 2015)
- **Derecho a la vida en condiciones dignas** (art. 11 C.P.)
- **Derecho a la seguridad social** (art. 48 C.P.)
- **Derecho a la integridad personal** (art. 12 C.P.)

## PRETENSIONES

**PRIMERA:** Ordenar a [NOMBRE DE LA EPS] que en el término de 48 horas autorice y garantice la prestación del tratamiento/medicamento/procedimiento [DESCRIPCIÓN].

**SEGUNDA:** Ordenar a [NOMBRE DE LA EPS] que se abstenga de negar, demorar o suspender los servicios de salud ordenados por el médico tratante.

**TERCERA:** Ordenar la continuidad del tratamiento mientras dure la enfermedad.

## FUNDAMENTOS DE DERECHO

- Artículos 11, 12, 48 y 49 de la Constitución Política
- Ley Estatutaria 1751 de 2015 (derecho fundamental a la salud)
- Ley 100 de 1993 (Sistema General de Seguridad Social en Salud)
- Decreto 780 de 2016 (Decreto Único Reglamentario del Sector Salud)
- Sentencia T-760 de 2008 (Corte Constitucional)

## ANEXOS

1. Copia de cédula de ciudadanía
2. Historia clínica completa
3. Orden médica del tratamiento/medicamento
4. Resolución o comunicación de negativa de la EPS
5. Documentos médicos adicionales

## NOTIFICACIONES

- **Accionante:** [DIRECCIÓN], Tel: [TELÉFONO], Email: [EMAIL]
- **Accionada:** [DIRECCIÓN DE LA EPS]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'accionante,eps,derecho_vulnerado,tratamiento_negado', 'constitucional', '1', '2026-12-07 00:00:50', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('const-002', 'tutela', 'Tutela por violación al derecho de petición', 'Cuando una entidad pública no responde un derecho de petición dentro de los términos legales', '**SEÑOR**
**JUEZ CONSTITUCIONAL**
**[CIUDAD]**

**Referencia:** Acción de Tutela - Violación al derecho de petición
**Accionante:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Accionada:** [NOMBRE DE LA ENTIDAD PÚBLICA]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, interpongo acción de tutela contra **[NOMBRE DE LA ENTIDAD]** por la vulneración de mi derecho fundamental de petición (art. 23 C.P.), con base en los siguientes:

## HECHOS

1. El día [FECHA DE RADICACIÓN] radicé derecho de petición ante [NOMBRE DE LA ENTIDAD] bajo el radicado No. [NÚMERO], solicitando [DESCRIPCIÓN DE LA SOLICITUD].

2. Han transcurrido más de [15/30] días hábiles desde la radicación sin que la entidad haya dado respuesta de fondo a mi petición.

3. La entidad [NO RESPONDIÓ / RESPONDIÓ DE MANERA EVASIVA / RESPONDIÓ FUERA DE TÉRMINO].

4. Esta omisión vulnera mi derecho fundamental de petición consagrado en el artículo 23 de la Constitución Política.

## DERECHOS VULNERADOS

- **Derecho fundamental de petición** (art. 23 C.P., Ley 1755 de 2015)

## PRETENSIONES

**PRIMERA:** Ordenar a [NOMBRE DE LA ENTIDAD] que en el término de 48 horas dé respuesta de fondo, clara, precisa y congruente al derecho de petición radicado el [FECHA] bajo el radicado No. [NÚMERO].

**SEGUNDA:** Ordenar que la respuesta sea completa y resuelva todas las solicitudes formuladas.

## FUNDAMENTOS DE DERECHO

- Artículo 23 de la Constitución Política
- Ley 1755 de 2015 (reglamentación del derecho de petición)
- Sentencia T-034 de 2019 (Corte Constitucional)

## ANEXOS

1. Copia de cédula
2. Copia del derecho de petición radicado
3. Comprobante de radicación
4. [Otros documentos]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'accionante,entidad,peticion_previa,fecha_radicacion', 'constitucional', '1', '2026-12-07 00:00:50', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('const-003', 'tutela', 'Tutela por derecho a la educación', 'Cuando se vulnera el derecho a la educación, especialmente en casos de FOMAG o universidades públicas', '**SEÑOR**
**JUEZ CONSTITUCIONAL**
**[CIUDAD]**

**Referencia:** Acción de Tutela - Derecho a la educación
**Accionante:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Accionada:** [SECRETARÍA DE EDUCACIÓN / UNIVERSIDAD / MEN]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, interpongo acción de tutela contra **[NOMBRE DE LA ENTIDAD]** por la vulneración de mi derecho fundamental a la educación, con base en los siguientes:

## HECHOS

1. Soy [docente vinculado/estudiante] de [INSTITUCIÓN EDUCATIVA / UNIVERSIDAD], según [certificado/acta] adjunto.

2. [DESCRIBIR LA SITUACIÓN: no me han pagado salarios, me negaron matrícula, no me reconocen antigüedad, etc.]

3. Esta situación vulnera mi derecho fundamental a la educación y, en algunos casos, mi mínimo vital.

## DERECHOS VULNERADOS

- **Derecho a la educación** (art. 67 C.P.)
- **Derecho al trabajo** (art. 25 C.P., cuando aplica)
- **Derecho al mínimo vital** (art. 1 C.P.)

## PRETENSIONES

**PRIMERA:** Ordenar a [NOMBRE DE LA ENTIDAD] la protección inmediata de mi derecho a la educación.

**SEGUNDA:** Ordenar [ACCIÓN ESPECÍFICA: pago de salarios, reconocimiento de derechos, matrícula, etc.].

## FUNDAMENTOS DE DERECHO

- Artículos 67, 25 y 53 de la Constitución Política
- Ley 115 de 1994 (Ley General de Educación)
- Estatuto Docente (Decreto 1278 de 2002)
- Sentencias T-406 de 1992, T-509 de 2007

## ANEXOS

1. Copia de cédula
2. Certificados laborales/académicos
3. [Documentos soporte]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'accionante,entidad_educativa,derecho_vulnerado', 'constitucional', '1', '2026-12-07 00:00:50', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('const-004', 'tutela', 'Tutela por derechos de los niños, niñas y adolescentes', 'Protección de derechos fundamentales de menores: salud, educación, alimentación, protección', '**SEÑOR**
**JUEZ CONSTITUCIONAL**
**[CIUDAD]**

**Referencia:** Acción de Tutela - Derechos de niños, niñas y adolescentes
**Accionante:** [NOMBRE DEL MENOR], representado por [NOMBRE DEL REPRESENTANTE]
**Accionada:** [NOMBRE DE LA ENTIDAD]

Yo, **[NOMBRE DEL REPRESENTANTE]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, actuando en calidad de [padre/madre/tutor] del menor **[NOMBRE DEL MENOR]**, identificado con T.I. No. [NÚMERO], interpongo acción de tutela para proteger los derechos fundamentales del menor, con base en los siguientes:

## HECHOS

1. El menor [NOMBRE] tiene [EDAD] años y padece [SITUACIÓN/ENFERMEDAD/CONDICIÓN].

2. [DESCRIBIR LA SITUACIÓN QUE VULNERA SUS DERECHOS]

3. Esta situación afecta directamente los derechos fundamentales del menor.

## DERECHOS VULNERADOS

- **Derechos prevalentes de los niños** (art. 44 C.P.)
- **Derecho a la salud** (art. 49 C.P.)
- **Derecho a la educación** (art. 67 C.P.)
- **Derecho a la alimentación** (art. 44 C.P.)
- **Derecho a la protección integral** (art. 44 C.P., Ley 1098 de 2006)

## PRETENSIONES

**PRIMERA:** Ordenar la protección inmediata de los derechos fundamentales del menor [NOMBRE].

**SEGUNDA:** Ordenar a [ENTIDAD] [ACCIÓN ESPECÍFICA].

## FUNDAMENTOS DE DERECHO

- Artículo 44 de la Constitución Política
- Ley 1098 de 2006 (Código de Infancia y Adolescencia)
- Convención sobre los Derechos del Niño
- Sentencia T-510 de 1992 (doctrina de protección integral)

## ANEXOS

1. Registro civil de nacimiento del menor
2. Documentos médicos/escolares
3. [Documentos soporte]

Atentamente,

**[NOMBRE DEL REPRESENTANTE]**
C.C. No. [NÚMERO]
En calidad de representante legal del menor [NOMBRE DEL MENOR]', 'menor,representante,entidad,derecho_vulnerado', 'constitucional', '1', '2026-12-07 00:00:51', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('const-005', 'tutela', 'Acción de Cumplimiento', 'Para exigir el cumplimiento de una ley o acto administrativo por parte de una autoridad', '**SEÑOR**
**JUEZ [CIVIL/ADMINISTRATIVO] DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Acción de Cumplimiento
**Accionante:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Autoridad demandada:** [NOMBRE DE LA AUTORIDAD]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, en ejercicio de la Acción de Cumplimiento consagrada en el artículo 87 de la Constitución Política y regulada por la Ley 393 de 1997, acudo ante su despacho para solicitar se ordene el cumplimiento de [LEY/ACTO ADMINISTRATIVO], con base en los siguientes:

## HECHOS

1. Existe la norma [NORMA] que establece la obligación de [DESCRIPCIÓN DE LA OBLIGACIÓN].

2. La autoridad [NOMBRE] tiene el deber legal de cumplir dicha norma.

3. A la fecha, la autoridad no ha dado cumplimiento a la norma, pese a haber transcurrido el tiempo razonable.

## PRETENSIONES

**PRIMERA:** Ordenar a [AUTORIDAD] el cumplimiento de [NORMA] en el término que su despacho señale.

**SEGUNDA:** Declarar el incumplimiento de la norma por parte de la autoridad.

## FUNDAMENTOS DE DERECHO

- Artículo 87 de la Constitución Política
- Ley 393 de 1997
- Decreto 2591 de 1991

## ANEXOS

1. Copia de la norma cuyo cumplimiento se solicita
2. Evidencia del incumplimiento
3. Copia de cédula

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'accionante,autoridad,norma_incumplida', 'constitucional', '1', '2026-12-07 00:00:51', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('d3fc2e5f-aa5f-4787-80b2-77b4f325711e', 'poder', 'Poder especial para proceso específico', 'Poder especial para representar a un cliente en un proceso judicial específico.', '**PODER ESPECIAL**

Yo, **[NOMBRE_DEL_PODERDANTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, confiero **PODER ESPECIAL** al abogado **[NOMBRE_DEL_ABOGADO]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA_DEL_ABOGADO]** y tarjeta profesional No. **[NÚMERO_DE_TARJETA_PROFESIONAL]**, para que en mi nombre y representación actúe en el proceso **[TIPO_DE_PROCESO]** que se sigue ante el **[JUZGADO]** de **[CIUDAD]**, bajo el radicado No. **[NÚMERO_DE_RADICADO]**.

### FACULTADES ESPECIALES

1. Promover el proceso y presentar la demanda.
2. Contestar demandas y reconvenciones.
3. Interponer y sustentar recursos de apelación, reposición y casación.
4. Solicitar y practicar pruebas.
5. Conciliar y transigir.
6. Recibir notificaciones.

En constancia, firmo en **[CIUDAD]** a los **[DÍA]** días del mes de **[MES]** de **[AÑO]**.

**[NOMBRE_DEL_PODERDANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**', 'NOMBRE_DEL_PODERDANTE,NÚMERO_DE_CÉDULA,NOMBRE_DEL_ABOGADO,NÚMERO_DE_CÉDULA_DEL_ABOGADO,NÚMERO_DE_TARJETA_PROFESIONAL,TIPO_DE_PROCESO,JUZGADO,CIUDAD,NÚMERO_DE_RADICADO,DÍA,MES,AÑO', 'procedimental', '1', '2026-12-09 21:06:06', null);
