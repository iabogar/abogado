insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('lab-004', 'demanda', 'Demanda por accidente de trabajo o enfermedad laboral', 'Para obtener reconocimiento de prestaciones por accidente de trabajo o enfermedad laboral', '**SEÑOR**
**JUEZ LABORAL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda por accidente de trabajo/enfermedad laboral
**Demandante:** [NOMBRE COMPLETO]
**Demandados:** [EMPRESA] y [ARL]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento demanda contra [EMPRESA] y [ARL] por accidente de trabajo/enfermedad laboral, con base en los siguientes:

## HECHOS

1. El [FECHA], mientras desempeñaba mis funciones como [CARGO] para [EMPRESA], sufrí [DESCRIBIR ACCIDENTE/ENFERMEDAD].

2. Fui atendido en [IPS/HOSPITAL], donde se diagnosticó [DIAGNÓSTICO].

3. La ARL [NOMBRE] [negó/retrasó] el reconocimiento de las prestaciones.

## PRETENSIONES

**PRIMERA:** Declarar el origen laboral del accidente/enfermedad.

**SEGUNDA:** Condenar al pago de:
- Incapacidades
- Indemnización por secuelas permanentes
- Perjuicios materiales y morales

## FUNDAMENTOS DE DERECHO

- Ley 100 de 1993
- Ley 1562 de 2012 (Sistema de Riesgos Laborales)
- Decreto 1295 de 1994

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]', 'demandante,arl,empresa,accidente_enfermedad', 'laboral', '1', '2026-12-07 00:00:53', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('lab-005', 'demanda', 'Liquidación de prestaciones sociales', 'Para el reconocimiento y pago de prestaciones sociales no pagadas', '**SEÑOR**
**JUEZ LABORAL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de prestaciones sociales
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DEL EMPLEADOR]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento demanda para el reconocimiento y pago de prestaciones sociales, con base en los siguientes:

## HECHOS

1. Presté servicios desde [FECHA INICIO] hasta [FECHA FIN].

2. Salario mensual: $[SALARIO].

3. El empleador no pagó las siguientes prestaciones:
   - Cesantías: $[MONTO]
   - Intereses de cesantías: $[MONTO]
   - Prima de servicios: $[MONTO]
   - Vacaciones: $[MONTO]

## PRETENSIONES

Condenar al pago de todas las prestaciones adeudadas más intereses moratorios (art. 65 CST).

**TOTAL:** $[MONTO]

## FUNDAMENTOS

- Artículos 99, 100, 101, 102 del CST
- Artículo 65 del CST (sanción moratoria)

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]', 'demandante,empleador,periodo,salario', 'laboral', '1', '2026-12-07 00:00:53', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('lab-006', 'poder', 'Poder para proceso laboral', 'Poder especial para apoderar abogado en proceso laboral', '**PODER ESPECIAL - PROCESO LABORAL**

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, en mi calidad de [demandante/demandado], confiero **PODER ESPECIAL** al abogado **[NOMBRE DEL APODERADO]**, T.P. No. [NÚMERO] del C.S. de la Judicatura, para que me represente en el proceso laboral de la referencia.

## FACULTADES ESPECIALES

1. Presentar la demanda/contestación
2. Interponer recursos
3. Conciliar y transigir
4. Desistir
5. Recibir pagos
6. Sustituir y revocar

## PROCESO

- **Radicado:** [NÚMERO]
- **Juzgado:** [JUZGADO]
- **Contraparte:** [NOMBRE]

**[NOMBRE DEL PODERDANTE]**
C.C. No. [NÚMERO]

**Acepto:**
**[NOMBRE DEL APODERADO]**
T.P. No. [NÚMERO]', 'poderdante,apoderado,proceso', 'laboral', '1', '2026-12-07 00:00:53', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('pen-001', 'demanda', 'Denuncia penal', 'Para poner en conocimiento de la Fiscalía un hecho que puede ser constitutivo de delito', '**SEÑORES**
**FISCALÍA GENERAL DE LA NACIÓN**
**[CIUDAD]**

**Referencia:** Denuncia penal
**Denunciante:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Denunciado:** [NOMBRE DEL DENUNCIADO o "POR DETERMINAR"]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, por medio del presente escrito presento **DENUNCIA PENAL** contra [NOMBRE DEL DENUNCIADO o "PERSONA POR DETERMINAR"], por los hechos que a continuación relaciono:

## HECHOS

1. El día [FECHA], aproximadamente a las [HORA], en [LUGAR], ocurrieron los siguientes hechos: [DESCRIBIR DETALLADAMENTE].

2. [Continuar describiendo los hechos con todos los detalles relevantes].

3. Como consecuencia de estos hechos, sufrí [DESCRIBIR DAÑOS/PERJUICIOS].

## DELITO PRESUNTAMENTE COMETIDO

Considero que los hechos descritos pueden constituir el delito de [TIPO DE DELITO], tipificado en el artículo [NÚMERO] de la Ley 599 de 2000 (Código Penal).

## PRUEBAS

1. [Pruebas documentales]
2. [Pruebas testimoniales - nombres y datos de testigos]
3. [Pruebas físicas]
4. [Exámenes médicos si aplica]

## SOLICITUD

Solicito se adelanten las investigaciones necesarias para determinar la responsabilidad penal de los autores y partícipes.

## NOTIFICACIONES

- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Email:** [EMAIL]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'denunciante,denunciado,hecho_delictivo', 'penal', '1', '2026-12-07 00:00:54', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('pen-002', 'poder', 'Poder para proceso penal (víctima)', 'Poder para apoderar abogado en calidad de víctima en proceso penal', '**PODER ESPECIAL - PROCESO PENAL (VÍCTIMA)**

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, en mi calidad de **VÍCTIMA** dentro del proceso penal de la referencia, confiero **PODER ESPECIAL** al abogado **[NOMBRE DEL APODERADO]**, T.P. No. [NÚMERO] del C.S. de la Judicatura.

## PROCESO

- **Radicado:** [NÚMERO]
- **Fiscalía:** [NÚMERO DE FISCALÍA]
- **Delito:** [TIPO DE DELITO]
- **Indiciado:** [NOMBRE]

## FACULTADES

1. Representarme como víctima
2. Solicitar pruebas
3. Interponer recursos
4. Solicitar medidas de protección
5. Solicitar reparación integral
6. Conciliar en incidente de reparación

**[NOMBRE DEL PODERDANTE]**
C.C. No. [NÚMERO]

**Acepto:**
**[NOMBRE DEL APODERADO]**
T.P. No. [NÚMERO]', 'poderdante,apoderado,proceso', 'penal', '1', '2026-12-07 00:00:54', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('pen-003', 'recurso', 'Recurso de apelación en proceso penal', 'Recurso de apelación contra decisiones en proceso penal', '**SEÑOR**
**[JUEZ DE CONOCIMIENTO/GARANTÍAS]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Recurso de apelación
**Radicado:** [NÚMERO]
**Recurre:** [NOMBRE COMPLETO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, actuando en calidad de [víctima/imputado/defensor], interpongo **RECURSO DE APELACIÓN** contra la [SENTENCIA/AUTO] de [FECHA], con base en los siguientes:

## MOTIVOS DE APELACIÓN

**PRIMERO:** [Primer motivo]

**SEGUNDO:** [Segundo motivo]

## PRETENSIONES

**PRIMERA:** Conceder el recurso de apelación.

**SEGUNDA:** Que el superior revoque/modifique la decisión.

## FUNDAMENTOS

- Artículo 31 de la Constitución Política
- Artículos 176 y ss. de la Ley 906 de 2004

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'recurrente,decision_recurre,razones', 'penal', '1', '2026-12-07 00:00:55', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('pen-004', 'demanda', 'Querella penal', 'Para delitos querellables (injuria, calumnia, violencia intrafamiliar, etc.)', '**SEÑOR**
**FISCAL [NÚMERO] LOCAL DE [CIUDAD]**

**Referencia:** Querella penal
**Querellante:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Querellado:** [NOMBRE DEL QUERELLADO]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento **QUERELLA PENAL** contra [NOMBRE DEL QUERELLADO] por el delito de [DELITO], con base en los siguientes:

## HECHOS

1. [Describir los hechos]

## DELITO

[DESCRIBIR EL DELITO y su tipificación]

## PRETENSIONES

Solicito se adelanten las investigaciones y se ejerza acción penal.

## FUNDAMENTOS

- Ley 599 de 2000 (Código Penal)
- Ley 906 de 2004 (Código de Procedimiento Penal)

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'querellante,querellado,delito', 'penal', '1', '2026-12-07 00:00:55', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('peticion-001', 'derecho_peticion', 'Derecho de Petición General', 'Plantilla para derecho de petición conforme al artículo 23 de la Constitución', '**[CIUDAD], [FECHA]**

**Señores:**
**[NOMBRE DE LA ENTIDAD]**
**[DIRECCIÓN]**
**[CIUDAD]**

**Referencia:** Derecho de Petición - Artículo 23 de la Constitución Política
**Peticionario:** [NOMBRE COMPLETO]
**C.C. No.:** [NÚMERO]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]** expedida en [LUGAR], en ejercicio del derecho fundamental de petición consagrado en el artículo 23 de la Constitución Política de Colombia y regulado por la Ley 1755 de 2015, respetuosamente me dirijo a su despacho para solicitar:

## PETICIÓN

[Describir de manera clara, precisa y concreta la solicitud. Por ejemplo:]

Que se sirva proporcionar [INFORMACIÓN SOLICITADA] relacionada con [TEMA ESPECÍFICO], conforme a los siguientes:

## HECHOS

1. [Describir hecho 1 relevante para la petición]
2. [Describir hecho 2]
3. [Describir hecho 3]

## FUNDAMENTOS DE DERECHO

- Artículo 23 de la Constitución Política de Colombia
- Ley 1755 de 2015 (reglamentación del derecho de petición)
- [Otras normas aplicables]

## ANEXOS

1. [Documento soporte 1]
2. [Documento soporte 2]

## NOTIFICACIONES

Recibiré respuesta y notificaciones en:

- **Dirección:** [DIRECCIÓN COMPLETA]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

Agradezco de antemano la atención prestada a la presente petición y quedo atento a su pronta respuesta dentro de los términos legales establecidos.

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO] de [LUGAR]
Teléfono: [TELÉFONO]
Correo: [EMAIL]', 'peticionario,entidad,peticion', 'constitucional', '1', '2026-12-06 23:23:36', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('poder-001', 'poder', 'Poder General para Apoderado Judicial', 'Plantilla de poder general para apoderar abogado en procesos judiciales', '**PODER GENERAL**

Yo, **[NOMBRE COMPLETO DEL PODERDANTE]**, mayor de edad, identificado con la cédula de ciudadanía No. **[NÚMERO]** expedida en [LUGAR], en mi calidad de [CALIDAD: accionante/demandante/apoderado], por medio del presente documento confiero **PODER GENERAL, AMPLIO Y SUFICIENTE** al abogado **[NOMBRE DEL APODERADO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]** y portador de la Tarjeta Profesional No. **[NÚMERO]** del Consejo Superior de la Judicatura, para que en mi nombre y representación actúe en el proceso de la referencia.

## FACULTADES

El apoderado queda facultado para:

1. **Representarme** en todas las actuaciones del proceso de la referencia.
2. **Presentar escritos**, memoriales y recursos.
3. **Solicitar y recibir notificaciones**.
4. **Aportar pruebas** y solicitar su práctica.
5. **Interponer recursos** de reposición, apelación, queja, casación y revisión.
6. **Desistir** de la acción, del recurso o del proceso, cuando lo considere conveniente.
7. **Transigir** y conciliar en los términos que estime pertinentes.
8. **Recibir pagos** y otorgar recibos a satisfacción.
9. **Sustituir** el presente poder, total o parcialmente.
10. **Revoar** la sustitución que hubiere hecho.
11. Ejercer en general todas las facultades necesarias para la defensa de mis intereses.

## PROCESO DE LA REFERENCIA

- **Radicado:** [NÚMERO DE RADICADO]
- **Juzgado:** [JUZGADO COMPETENTE]
- **Tipo de proceso:** [TIPO DE PROCESO]
- **Parte contraria:** [NOMBRE DE LA PARTE CONTRARIA]

## VIGENCIA

El presente poder tendrá vigencia hasta tanto no sea revocado expresamente por el poderdante mediante comunicación escrita dirigida al apoderado y al despacho judicial correspondiente.

En constancia de lo anterior, firmo el presente documento en [CIUDAD], a los [DÍA] días del mes de [MES] de [AÑO].

**[NOMBRE COMPLETO DEL PODERDANTE]**
C.C. No. [NÚMERO] de [LUGAR]

**Acepto el poder:**

**[NOMBRE DEL APODERADO]**
T.P. No. [NÚMERO] del C.S. de la Judicatura', 'poderdante,apoderado,proceso', 'procedimental', '1', '2026-12-06 23:23:36', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-002', 'demanda', 'Memorial de alegatos de conclusión', 'Escrito para presentar argumentos finales antes de la sentencia', '**SEÑOR**
**[JUEZ O MAGISTRADO]**
**[DESPACHO]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Alegatos de conclusión
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, actuando en calidad de [CALIDAD PROCESAL], dentro del término legal, presento **ALEGATOS DE CONCLUSIÓN**:

## ARGUMENTOS DE HECHO

1. [Primer argumento de hecho]
2. [Segundo argumento de hecho]

## ARGUMENTOS DE DERECHO

1. [Primer argumento de derecho con normas y jurisprudencia]
2. [Segundo argumento de derecho]

## CONCLUSIONES

Con base en lo expuesto, solicito al Señor [JUEZ/MAGISTRADO] acceder a las pretensiones de [mi parte].

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'otorgante,proceso,argumentos', 'procedimental', '1', '2026-12-07 00:00:57', null);
