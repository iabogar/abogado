insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('b8bb1e81-1a77-433c-abf7-32f3ad046a00', 'derecho_peticion', 'Derecho de petición de documentos', 'Derecho de petición específico para solicitar copias de documentos a una entidad pública.', '**[NOMBRE_DE_LA_ENTIDAD]**
**[DIRECCIÓN_DE_LA_ENTIDAD]**
**[CIUDAD]**

**Asunto:** Derecho de petición de documentos (Art. 23 C.P., Ley 1712 de 2014)

Yo, **[NOMBRE_DEL_PETICIONARIO]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, en ejercicio del derecho de petición y del derecho de acceso a la información pública, solicito:

### PETICIÓN

Se me expidan copias **[SIMPLES/AUTÉNTICAS]** de los siguientes documentos:

1. **[DOCUMENTO_1]**
2. **[DOCUMENTO_2]**
3. **[DOCUMENTO_3]**

### FUNDAMENTOS

- **Artículo 23 de la Constitución Política**: Derecho de petición.
- **Ley 1712 de 2014**: Derecho de acceso a la información pública.
- **Ley 1755 de 2015**: Régimen del derecho de petición.

Agradezco dar respuesta dentro del término de **10 días hábiles** (materia documental).

Atentamente,

**[NOMBRE_DEL_PETICIONARIO]**
C.C. No. **[NÚMERO_DE_CÉDULA]**
Email: **[EMAIL]**', 'NOMBRE_DE_LA_ENTIDAD,DIRECCIÓN_DE_LA_ENTIDAD,CIUDAD,NOMBRE_DEL_PETICIONARIO,NÚMERO_DE_CÉDULA,DOCUMENTO_1,DOCUMENTO_2,DOCUMENTO_3,EMAIL', 'administrativo', '1', '2026-12-09 21:06:06', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('bc75ed54-2c63-4bf5-99bb-640f98fb7020', 'demanda', 'Demanda ejecutiva (título valor)', 'Demanda ejecutiva para cobrar una obligación documentada en un título valor (pagaré, letra de cambio, cheque).', '**SEÑOR**
**JUEZ [CIVIL/CIRCUITO] DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Proceso Ejecutivo
**Demandante:** [NOMBRE_DEL_DEMANDANTE]
**Demandado:** [NOMBRE_DEL_DEMANDADO]

Yo, **[NOMBRE_DEL_DEMANDANTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, acudo ante su despacho para promover **PROCESO EJECUTIVO** contra **[NOMBRE_DEL_DEMANDADO]**, con base en el **[PAGARÉ/LETRA_DE_CAMBIO/CHEQUE]** anexo, por la suma de **[MONTO]**.

### HECHOS

1. El **[FECHA]**, el demandado suscribió a mi favor un **[PAGARÉ/LETRA_DE_CAMBIO/CHEQUE]** por la suma de **[MONTO]**.
2. La obligación venció el **[FECHA_DE_VENCIMIENTO]** y no ha sido pagada.
3. He agotado los medios de cobro extrajudicial sin éxito.

### FUNDAMENTOS DE DERECHO

- **Artículos 488 y siguientes del Código de Comercio**: Títulos valores.
- **Artículo 422 del Código General del Proceso**: Proceso ejecutivo.

### PRETENSIÓN

Solicito se libre mandamiento de pago contra **[NOMBRE_DEL_DEMANDADO]** por la suma de **[MONTO]** más intereses y costas.

### PRUEBAS

1. **[PAGARÉ/LETRA_DE_CAMBIO/CHEQUE]** original.
2. Certificado de no pago (si aplica).

Atentamente,

**[NOMBRE_DEL_DEMANDANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**', 'NOMBRE_DEL_DEMANDANTE,NÚMERO_DE_CÉDULA,NOMBRE_DEL_DEMANDADO,MONTO,FECHA,FECHA_DE_VENCIMIENTO,CIUDAD', 'civil', '1', '2026-12-09 21:06:05', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('be3ba296-f294-46fc-9cea-64a16ee28cb1', 'tutela', 'Tutela por derecho a la salud', 'Acción de tutela para proteger el derecho fundamental a la salud cuando una EPS o IPS niega o demora servicios médicos.', '**SEÑOR**
**JUEZ CONSTITUCIONAL DE TURNO**
**[CIUDAD]**

**Referencia:** Acción de Tutela
**Derecho vulnerado:** Salud (Art. 49 C.P.)
**Accionante:** [NOMBRE_DEL_ACCIONANTE]
**Accionado:** [NOMBRE_DE_LA_EPS_O_IPS]

Yo, **[NOMBRE_DEL_ACCIONANTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]** expedida en **[LUGAR_DE_EXPEDICIÓN]**, actuando en nombre propio, interpongo **ACCIÓN DE TUTELA** contra **[NOMBRE_DE_LA_EPS_O_IPS]**, con el fin de que se proteja mi derecho fundamental a la **SALUD**, con base en los siguientes:

### HECHOS

1. Me encuentro afiliado a **[NOMBRE_DE_LA_EPS]** desde **[FECHA_DE_AFILIACIÓN]**.
2. El día **[FECHA]**, el médico tratante ordenó **[TRATAMIENTO/MEDICAMENTO/CIRUGÍA]**.
3. La EPS ha negado/demorado la prestación del servicio argumentando **[RAZÓN_DE_LA_NEGACIÓN]**.
4. Esta situación afecta mi derecho a la salud y pone en riesgo mi **[VIDE/DIGNIDAD/INTEGRIDAD]**.

### FUNDAMENTOS DE DERECHO

- **Artículo 49 de la Constitución Política**: Derecho a la salud.
- **Ley 100 de 1993**: Sistema General de Seguridad Social en Salud.
- **Sentencia T-760 de 2008**: Unificación del plan de beneficios.

### PRETENSIÓN

Solicito se ordene a **[NOMBRE_DE_LA_EPS_O_IPS]** que en el término de **48 horas** proceda a **[AUTORIZAR/PROPORCIONAR/REALIZAR]** el **[TRATAMIENTO/MEDICAMENTO/CIRUGÍA]** ordenado por el médico tratante.

### ANEXOS

1. Copia de cédula de ciudadanía.
2. Historia clínica.
3. Orden médica.
4. Respuesta de la EPS (si existe).

Atentamente,

**[NOMBRE_DEL_ACCIONANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**
Teléfono: **[TELÉFONO]**
Dirección: **[DIRECCIÓN]**
Email: **[EMAIL]**', 'NOMBRE_DEL_ACCIONANTE,NÚMERO_DE_CÉDULA,LUGAR_DE_EXPEDICIÓN,NOMBRE_DE_LA_EPS_O_IPS,FECHA_DE_AFILIACIÓN,FECHA,TRATAMIENTO/MEDICAMENTO/CIRUGÍA,RAZÓN_DE_LA_NEGACIÓN,CIUDAD,TELÉFONO,DIRECCIÓN,EMAIL', 'constitucional', '1', '2026-12-09 21:06:04', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('civ-001', 'demanda', 'Demanda ejecutiva', 'Para cobrar obligaciones claras, expresas y exigibles documentadas en título ejecutivo', '**SEÑOR**
**JUEZ [NÚMERO] CIVIL DEL CIRCUITO/MUNICIPAL DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda ejecutiva
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DEL DEUDOR]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento **DEMANDA EJECUTIVA** contra [DEUDOR], con base en los siguientes:

## TÍTULO EJECUTIVO

[DESCRIBIR EL TÍTULO: pagaré, letra de cambio, contrato, factura, etc.] de fecha [FECHA] por valor de $[MONTO].

## HECHOS

1. El demandado suscribió el título ejecutivo de la referencia.
2. La obligación es clara, expresa y exigible.
3. El demandado no ha pagado la obligación a pesar del requerimiento.

## PRETENSIONES

**PRIMERA:** Librar mandamiento de pago por la suma de $[MONTO] más intereses.

**SEGUNDA:** Decretar embargo y secuestro de bienes.

**TERCERA:** Condenar en costas.

## FUNDAMENTOS

- Artículos 422 y siguientes del CGP
- [Normas específicas según el título]

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]', 'demandante,deudor,titulo_ejecutivo,valor', 'civil', '1', '2026-12-07 00:00:53', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('civ-002', 'demanda', 'Demanda de restitución de inmueble arrendado', 'Para recuperar un inmueble arrendado cuando el arrendatario no lo entrega', '**SEÑOR**
**JUEZ CIVIL MUNICIPAL DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de restitución de inmueble arrendado
**Demandante:** [NOMBRE DEL ARRENDADOR]
**Demandado:** [NOMBRE DEL ARRENDATARIO]

**[NOMBRE DEL ARRENDADOR]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento **DEMANDA DE RESTITUCIÓN** del inmueble ubicado en [DIRECCIÓN], con base en los siguientes:

## HECHOS

1. Arrendé el inmueble ubicado en [DIRECCIÓN] al demandado mediante contrato de [FECHA].

2. Canon de arrendamiento: $[MONTO] mensual.

3. El demandado incumplió [NO PAGÓ CANONES / VENCIMIENTO DEL CONTRATO / OTRA CAUSAL].

4. El inmueble no ha sido restituido pese al requerimiento.

## PRETENSIONES

**PRIMERA:** Ordenar la restitución del inmueble.

**SEGUNDA:** Condenar al pago de cánones adeudados: $[MONTO].

**TERCERA:** Condenar en costas.

## FUNDAMENTOS

- Ley 820 de 2003 (régimen de arrendamiento de vivienda urbana)
- Código Civil (arts. 2001 y ss.)

Atentamente,

**[NOMBRE DEL ARRENDADOR]**
C.C. No. [NÚMERO]', 'arrendador,arrendatario,inmueble,causal', 'civil', '1', '2026-12-07 00:00:53', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('civ-003', 'demanda', 'Demanda de divorcio', 'Para solicitar el divorcio ante juez civil de familia', '**SEÑOR**
**JUEZ [NÚMERO] DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de divorcio
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DEL CÓNYUGE]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento **DEMANDA DE DIVORCIO** con base en los siguientes:

## HECHOS

1. Contraje matrimonio con [NOMBRE DEL CÓNYUGE] el [FECHA], según registro civil adjunto.

2. De este matrimonio [hay/no hay] hijos [menores/mayores de edad].

3. [DESCRIBIR LA CAUSAL: separación de cuerpos por más de 2 años, mutuo consentimiento, causal específica, etc.]

## PRETENSIONES

**PRIMERA:** Decretar el divorcio del matrimonio.

**SEGUNDA:** [Si aplica: fijar cuota alimentaria, custodia, etc.]

**TERCERA:** Liquidar la sociedad conyugal.

## FUNDAMENTOS

- Artículo 42 de la Constitución Política
- Código Civil (arts. 154 y ss.)
- Código de Familia

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]', 'demandante,conyuge,causal', 'civil', '1', '2026-12-07 00:00:54', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('civ-004', 'demanda', 'Demanda de alimentos', 'Para fijar cuota alimentaria a favor de hijos o parientes', '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de alimentos
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DEL ALIMENTANTE]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, en representación de [NOMBRE DEL BENEFICIARIO], presento **DEMANDA DE ALIMENTOS** con base en los siguientes:

## HECHOS

1. [NOMBRE DEL BENEFICIARIO] es [hijo/cónyuge/pariente] del demandado.

2. El demandado no ha cumplido con su obligación alimentaria.

3. Las necesidades del beneficiario incluyen: alimentación, salud, educación, vivienda.

## PRETENSIONES

**PRIMERA:** Fijar cuota alimentaria de $[MONTO] mensual.

**SEGUNDA:** Condenar al pago de alimentos retroactivos.

**TERCERA:** Decretar embargo de bienes si no cumple.

## FUNDAMENTOS

- Artículo 44 de la Constitución Política
- Código Civil (arts. 411 y ss.)
- Código de Infancia y Adolescencia

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]', 'demandante,alimentante,beneficiario', 'civil', '1', '2026-12-07 00:00:54', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('civ-005', 'demanda', 'Demanda de sucesión intestada', 'Para iniciar la sucesión de una persona que murió sin testamento', '**SEÑOR**
**JUEZ [NÚMERO] CIVIL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de sucesión intestada
**Causante:** [NOMBRE DEL DIFUNTO]
**Peticionarios:** [NOMBRES DE LOS HEREDEROS]

**[NOMBRES DE LOS HEREDEROS]**, identificados con las cédulas de ciudadanía No. [NÚMEROS], presentamos **DEMANDA DE SUCESIÓN INTESTADA** del señor(a) [NOMBRE DEL CAUSANTE], quien falleció el [FECHA], con base en los siguientes:

## HECHOS

1. El causante falleció el [FECHA] en [CIUDAD].

2. No otorgó testamento.

3. Los herederos somos: [LISTAR HEREDEROS con parentesco].

4. El causante era propietario de los siguientes bienes: [LISTAR BIENES].

## PRETENSIONES

**PRIMERA:** Abrir la sucesión intestada.

**SEGUNDA:** Declarar herederos a los peticionarios.

**TERCERA:** Adjudicar los bienes.

## ANEXOS

1. Registro civil de defunción
2. Registros civiles de nacimiento de herederos
3. Registro civil de matrimonio (si aplica)
4. Certificados de tradición de bienes
5. Avalúos

Atentamente,

**[NOMBRES DE LOS HEREDEROS]**', 'peticionario,causante,herederos', 'civil', '1', '2026-12-07 00:00:54', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('civ-006', 'demanda', 'Demanda de pertenencia', 'Para adquirir la propiedad de un inmueble por prescripción adquisitiva', '**SEÑOR**
**JUEZ CIVIL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de pertenencia
**Demandante:** [NOMBRE COMPLETO]
**Inmueble:** [DIRECCIÓN DEL INMUEBLE]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento **DEMANDA DE PERTENENCIA** sobre el inmueble ubicado en [DIRECCIÓN], con base en los siguientes:

## HECHOS

1. He poseído el inmueble de manera **pacífica, pública y continua** desde el [FECHA INICIO].

2. La posesión ha sido **ininterrumpida** por más de [5/10] años.

3. He actuado como **propietario** del inmueble: pagando impuestos, realizando mejoras, etc.

## PRETENSIONES

**PRIMERA:** Declarar la pertenencia del inmueble a mi favor.

**SEGUNDA:** Ordenar la inscripción en la Oficina de Registro de Instrumentos Públicos.

## FUNDAMENTOS

- Artículos 2512 y ss. del Código Civil
- Decreto 1250 de 1970

## ANEXOS

1. Certificado de tradición y libertad
2. Recibos de impuestos prediales
3. [Otros documentos]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'demandante,inmueble,fecha_inicio_posesion', 'civil', '1', '2026-12-07 00:16:46', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('com-001', 'demanda', 'Demanda ejecutiva comercial', 'Para cobrar títulos valores comerciales (pagarés, letras, cheques)', '**SEÑOR**
**JUEZ [NÚMERO] CIVIL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda ejecutiva comercial
**Demandante:** [NOMBRE]
**Demandado:** [NOMBRE DEL DEUDOR]

**[NOMBRE]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento **DEMANDA EJECUTIVA** contra [DEUDOR] con base en el título valor de la referencia:

## TÍTULO VALOR

[Pagaré/Letra de cambio/Cheque] No. [NÚMERO] de fecha [FECHA] por valor de $[MONTO].

## HECHOS

1. El demandado suscribió el título valor.
2. La obligación es clara, expresa y exigible.
3. No ha sido pagada a pesar del requerimiento.

## PRETENSIONES

**PRIMERA:** Librar mandamiento de pago por $[MONTO] más intereses.

**SEGUNDA:** Decretar embargo.

## FUNDAMENTOS

- Código de Comercio (arts. 780 y ss.)
- CGP (arts. 422 y ss.)

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]', 'demandante,deudor,titulo,valor', 'comercial', '1', '2026-12-07 00:00:56', null);
