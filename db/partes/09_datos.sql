insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-024', 'Término para contestar demanda ejecutiva comercial', 'Término para proponer excepciones en proceso ejecutivo comercial', '10', 'habiles', 'demanda_comercial', 'CGP, art. 442', 'comercial', 'demandado', 'Vencido el término, se precluye la oportunidad de proponer excepciones', '1', '2026-12-07 01:35:51');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-025', 'Término para solicitar copias de actuaciones', 'Término para que el juzgado expida copias solicitadas', '5', 'habiles', 'general', 'CGP, art. 126', 'procedimental', 'juzgado', 'Vencido el término, se puede quejar ante el superior', '1', '2026-12-07 01:35:52');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-026', 'Término para notificar sentencia', 'Término dentro del cual debe notificarse la sentencia', '3', 'habiles', 'general', 'CGP, art. 304', 'procedimental', 'juzgado', 'Vencido el término sin notificación, se puede solicitar que se haga', '1', '2026-12-07 01:35:52');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-027', 'Término de ejecutoria de sentencia', 'Término para que la sentencia quede en firme (sin recursos)', '5', 'habiles', 'general', 'CGP, art. 309', 'procedimental', 'partes', 'Vencido el término sin interponer recursos, la sentencia queda en firme', '1', '2026-12-07 01:35:52');
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('38ea6c78-3572-464c-8201-18fe0a521564', 'contrato', 'Contrato de arrendamiento de vivienda urbana', 'Contrato de arrendamiento para vivienda urbana según la Ley 820 de 2003.', '**CONTRATO DE ARRENDAMIENTO DE VIVIENDA URBANA**

Entre los suscritos:

**ARRENDADOR:** [NOMBRE_DEL_ARRENDADOR], identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**.

**ARRENDATARIO:** [NOMBRE_DEL_ARRENDATARIO], identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**.

Hemos celebrado el presente **CONTRATO DE ARRENDAMIENTO** regido por la **Ley 820 de 2003** y las siguientes:

### CLÁUSULAS

**PRIMERA - OBJETO:** El arrendador da en arrendamiento al arrendatario el inmueble ubicado en **[DIRECCIÓN]**.

**SEGUNDA - CANON:** El canon de arrendamiento mensual es de **[MONTO]** pesos, pagaderos dentro de los primeros **[DÍAS]** días de cada mes.

**TERCERA - DURACIÓN:** El contrato tendrá una duración de **[MESES]** meses, contados a partir del **[FECHA_DE_INICIO]**.

**CUARTA - DESTINACIÓN:** El inmueble se destinará exclusivamente para **vivienda**.

**QUINTA - DEPÓSITO:** El arrendatario entrega en depósito la suma de **[MONTO]** para garantizar el cumplimiento del contrato.

**SEXTA - TERMINACIÓN:** El contrato terminará por vencimiento del plazo, mutuo acuerdo, o causal legal.

En constancia, firmamos en **[CIUDAD]** a los **[DÍA]** días del mes de **[MES]** de **[AÑO]**.

**ARRENDADOR:** ___________________
**ARRENDATARIO:** ___________________', 'NOMBRE_DEL_ARRENDADOR,NÚMERO_DE_CÉDULA,NOMBRE_DEL_ARRENDATARIO,DIRECCIÓN,MONTO,DÍAS,MESES,FECHA_DE_INICIO,CIUDAD,DÍA,MES,AÑO', 'civil', '1', '2026-12-09 21:06:07', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('39cccd04-dc85-4a7e-8766-e2c5feb28d24', 'tutela', 'Tutela por mínimo vital (pensión)', 'Acción de tutela para proteger el derecho al mínimo vital cuando una pensión es inferior al salario mínimo o no se ha reconocido.', '**SEÑOR**
**JUEZ CONSTITUCIONAL DE TURNO**
**[CIUDAD]**

**Referencia:** Acción de Tutela
**Derecho vulnerado:** Mínimo vital y seguridad social (Arts. 1, 48, 53 C.P.)
**Accionante:** [NOMBRE_DEL_ACCIONANTE]
**Accionado:** [NOMBRE_DEL_FONDO_DE_PENSIONES]

Yo, **[NOMBRE_DEL_ACCIONANTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, interpongo **ACCIÓN DE TUTELA** contra **[NOMBRE_DEL_FONDO_DE_PENSIONES]**, para proteger mi derecho al **MÍNIMO VITAL**.

### HECHOS

1. Cumplo los requisitos para obtener pensión de vejez/sobreviviente.
2. La pensión reconocida es de **[MONTO]**, inferior al salario mínimo legal.
3. Esta situación me impide cubrir mis necesidades básicas.

### FUNDAMENTOS DE DERECHO

- **Artículos 1, 48, 53 de la Constitución Política**.
- **Sentencia SU-090 de 2000**: Mínimo vital como derecho fundamental conexo.
- **Ley 100 de 1993**: Sistema General de Pensiones.

### PRETENSIÓN

Solicito se ordene a **[NOMBRE_DEL_FONDO_DE_PENSIONES]** que en el término de **48 horas** ajuste mi pensión al **salario mínimo legal mensual vigente**.

Atentamente,

**[NOMBRE_DEL_ACCIONANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**', 'NOMBRE_DEL_ACCIONANTE,NÚMERO_DE_CÉDULA,NOMBRE_DEL_FONDO_DE_PENSIONES,MONTO,CIUDAD', 'constitucional', '1', '2026-12-09 21:06:04', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('4ecc267a-47f5-490c-a582-88191f16383b', 'poder', 'Poder especial para actuaciones judiciales', 'Poder especial para que un abogado represente a su cliente en un proceso judicial determinado.', '**PODER ESPECIAL**

Yo, **[NOMBRE_DEL_PODERDANTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]** expedida en **[LUGAR_DE_EXPEDICIÓN]**, por medio del presente documento confiero **PODER ESPECIAL** al abogado **[NOMBRE_DEL_ABOGADO]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA_DEL_ABOGADO]** y tarjeta profesional No. **[NÚMERO_DE_TARJETA_PROFESIONAL]** del Consejo Superior de la Judicatura, para que en mi nombre y representación actúe en el proceso **[TIPO_DE_PROCESO]** que se sigue ante el **[JUZGADO]** de **[CIUDAD]**, bajo el radicado No. **[NÚMERO_DE_RADICADO]**.

### FACULTADES

El apoderado podrá:

1. Promover y contestar demandas.
2. Interponer y sustentar recursos.
3. Solicitar y practicar pruebas.
4. Conciliar, transigir y desistir.
5. Recibir notificaciones.
6. Cobrar y recibir sumas de dinero.
7. Sustituir el poder y revocar la sustitución.
8. Realizar todos los actos necesarios para la defensa de mis intereses.

### VIGENCIA

Este poder tendrá vigencia hasta que sea revocado expresamente por escrito.

En constancia, firmo en **[CIUDAD]** a los **[DÍA]** días del mes de **[MES]** de **[AÑO]**.

**[NOMBRE_DEL_PODERDANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**', 'NOMBRE_DEL_PODERDANTE,NÚMERO_DE_CÉDULA,LUGAR_DE_EXPEDICIÓN,NOMBRE_DEL_ABOGADO,NÚMERO_DE_CÉDULA_DEL_ABOGADO,NÚMERO_DE_TARJETA_PROFESIONAL,CIUDAD,DÍA,MES,AÑO', 'procedimental', '1', '2026-12-09 21:06:05', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('55e7b320-9509-4095-a2af-0139f24ac9be', 'liquidacion', 'Liquidación de prestaciones sociales', 'Liquidación completa de prestaciones sociales al terminar un contrato de trabajo.', '**LIQUIDACIÓN DE PRESTACIONES SOCIALES**

**Trabajador:** [NOMBRE_DEL_TRABAJADOR]
**Cédula:** [NÚMERO_DE_CÉDULA]
**Cargo:** [CARGO]
**Fecha de ingreso:** [FECHA_DE_INGRESO]
**Fecha de retiro:** [FECHA_DE_RETIRO]
**Último salario:** $[ÚLTIMO_SALARIO]
**Tiempo de servicios:** [AÑOS] años, [MESES] meses, [DÍAS] días

### CONCEPTOS

| Concepto | Base | Valor |
|----------|------|-------|
| Saldo de salario | [DÍAS] días | $[VALOR] |
| Cesantías | [DÍAS] días | $[VALOR] |
| Intereses de cesantías | [DÍAS] días | $[VALOR] |
| Prima de servicios | [DÍAS] días | $[VALOR] |
| Vacaciones | [DÍAS] días | $[VALOR] |
| Indemnización (si aplica) | [DÍAS] días | $[VALOR] |
| **TOTAL** | | **$[TOTAL]** |

### FÓRMULAS

- **Cesantías:** Último salario × días trabajados / 360
- **Intereses de cesantías:** Cesantías × días / 360 × 0.12
- **Prima:** Último salario × días trabajados / 360
- **Vacaciones:** Último salario × días trabajados / 720

En constancia, firmamos en **[CIUDAD]** a los **[DÍA]** días del mes de **[MES]** de **[AÑO]**.

**EMPLEADOR:** ___________________
**TRABAJADOR:** ___________________', 'NOMBRE_DEL_TRABAJADOR,NÚMERO_DE_CÉDULA,CARGO,FECHA_DE_INGRESO,FECHA_DE_RETIRO,ÚLTIMO_SALARIO,AÑOS,MESES,DÍAS,VALOR,TOTAL,CIUDAD,DÍA,MES,AÑO', 'laboral', '1', '2026-12-09 21:06:07', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('5bd3a52f-2d58-4f0a-aed0-5404f509e20b', 'derecho_peticion', 'Derecho de petición general', 'Derecho de petición genérico para solicitar información o actuación a cualquier autoridad pública o privada.', '**[NOMBRE_DE_LA_ENTIDAD]**
**[DIRECCIÓN_DE_LA_ENTIDAD]**
**[CIUDAD]**

**Asunto:** Derecho de petición (Art. 23 C.P.)
**Referencia:** Solicitud de **[ASUNTO]**

Yo, **[NOMBRE_DEL_PETICIONARIO]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, en ejercicio del derecho de petición consagrado en el **artículo 23 de la Constitución Política** y regulado por la **Ley 1755 de 2015**, respetuosamente solicito:

### PETICIÓN

**[DESCRIPCIÓN_DETALLADA_DE_LA_SOLICITUD]**

### FUNDAMENTOS

**[FUNDAMENTOS_DE_LA_SOLICITUD]**

### ANEXOS

**[LISTA_DE_ANEXOS]**

Agradezco dar respuesta de fondo dentro del término legal de **15 días hábiles**.

Atentamente,

**[NOMBRE_DEL_PETICIONARIO]**
C.C. No. **[NÚMERO_DE_CÉDULA]**
Dirección: **[DIRECCIÓN]**
Teléfono: **[TELÉFONO]**
Email: **[EMAIL]**', 'NOMBRE_DE_LA_ENTIDAD,DIRECCIÓN_DE_LA_ENTIDAD,CIUDAD,ASUNTO,NOMBRE_DEL_PETICIONARIO,NÚMERO_DE_CÉDULA,DESCRIPCIÓN_DETALLADA_DE_LA_SOLICITUD,FUNDAMENTOS_DE_LA_SOLICITUD,LISTA_DE_ANEXOS,DIRECCIÓN,TELÉFONO,EMAIL', 'administrativo', '1', '2026-12-09 21:06:06', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('646c9dd1-c9b0-427f-938d-7c9978803718', 'demanda', 'Demanda de restitución de inmueble arrendado', 'Demanda para recuperar la posesión de un inmueble arrendado cuando el arrendatario no lo devuelve al terminar el contrato.', '**SEÑOR**
**JUEZ [CIVIL/MUNICIPAL] DE [CIUDAD]**
**E. S. D.**

**Referencia:** Proceso de Restitución de Inmueble Arrendado
**Demandante:** [NOMBRE_DEL_ARRENDADOR]
**Demandado:** [NOMBRE_DEL_ARRENDATARIO]

Yo, **[NOMBRE_DEL_ARRENDADOR]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, acudo ante su despacho para promover **PROCESO DE RESTITUCIÓN DE INMUEBLE ARRENDADO** contra **[NOMBRE_DEL_ARRENDATARIO]**.

### HECHOS

1. El **[FECHA]** celebré contrato de arrendamiento con el demandado sobre el inmueble ubicado en **[DIRECCIÓN]**.
2. El contrato terminó el **[FECHA_DE_TERMINACIÓN]** por **[VENCIMIENTO_DEL_PLAZO/INCUMPLIMIENTO]**.
3. El demandado se niega a restituir el inmueble pese a mis requerimientos.

### FUNDAMENTOS DE DERECHO

- **Artículos 2004, 2005, 2006 del Código Civil**.
- **Ley 820 de 2003**: Régimen de arrendamiento de vivienda urbana.

### PRETENSIÓN

Solicito se ordene la **restitución del inmueble** ubicado en **[DIRECCIÓN]** y el pago de cánones de arrendamiento causados.

Atentamente,

**[NOMBRE_DEL_ARRENDADOR]**
C.C. No. **[NÚMERO_DE_CÉDULA]**', 'NOMBRE_DEL_ARRENDADOR,NÚMERO_DE_CÉDULA,NOMBRE_DEL_ARRENDATARIO,FECHA,FECHA_DE_TERMINACIÓN,DIRECCIÓN,CIUDAD', 'civil', '1', '2026-12-09 21:06:05', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('8e98cc20-4de5-4e3e-9c98-1891a7f37f9e', 'demanda', 'Demanda de pertenencia (prescripción adquisitiva)', 'Demanda para adquirir el dominio de un inmueble por prescripción adquisitiva extraordinaria (10 años de posesión).', '**SEÑOR**
**JUEZ [CIVIL/CIRCUITO] DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Proceso de Pertenencia
**Demandante:** [NOMBRE_DEL_DEMANDANTE]
**Demandado:** [NOMBRE_DEL_PROPIETARIO_REGISTRADO]

Yo, **[NOMBRE_DEL_DEMANDANTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, por medio del presente escrito acudo ante su despacho para promover **PROCESO DE PERTENENCIA** sobre el inmueble **[DESCRIPCIÓN_DEL_INMUEBLE]**, con base en los siguientes:

### HECHOS

1. Desde **[FECHA_DE_INICIO_DE_POSESIÓN]** poseo el inmueble ubicado en **[DIRECCIÓN]**.
2. Mi posesión ha sido **continua, pacífica y pública** durante más de **10 años**.
3. El inmueble se encuentra registrado en la Oficina de Registro de Instrumentos Públicos de **[CIUDAD]** bajo la matrícula inmobiliaria No. **[NÚMERO]**.
4. El propietario registrado es **[NOMBRE_DEL_PROPIETARIO]**, pero he ejercido actos de señor y dueño.

### FUNDAMENTOS DE DERECHO

- **Artículos 2510, 2511, 2512 del Código Civil**: Prescripción adquisitiva extraordinaria.
- **Artículo 58 de la Constitución Política**: Derecho de propiedad.

### PRETENSIÓN

Solicito se declare que he adquirido por **prescripción adquisitiva extraordinaria** el dominio del inmueble **[DESCRIPCIÓN_DEL_INMUEBLE]**, y se ordene su inscripción a mi nombre en el Registro de Instrumentos Públicos.

### PRUEBAS

1. Certificado de tradición y libertad.
2. Avalúo catastral.
3. Testimonios de vecinos.
4. Recibos de servicios públicos.

Atentamente,

**[NOMBRE_DEL_DEMANDANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**
Dirección: **[DIRECCIÓN]**
Teléfono: **[TELÉFONO]**', 'NOMBRE_DEL_DEMANDANTE,NÚMERO_DE_CÉDULA,NOMBRE_DEL_PROPIETARIO_REGISTRADO,DESCRIPCIÓN_DEL_INMUEBLE,FECHA_DE_INICIO_DE_POSESIÓN,DIRECCIÓN,CIUDAD,NÚMERO,TELÉFONO', 'civil', '1', '2026-12-09 21:06:05', null);
