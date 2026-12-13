insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-002', 'calculadoras', 'Calculadora de Intereses Comerciales y Verificación de Tasa de Usura', 'Liquidación de intereses comerciales con control de usura', '[{"key":"capital_adeudado","label":"Capital adeudado","obligatorio":true},{"key":"fecha_mora","label":"Fecha de constitución en mora","obligatorio":true},{"key":"fecha_corte","label":"Fecha de corte para el cálculo","obligatorio":true},{"key":"tasa_interes","label":"Tasa de interés pactada o legal aplicable","obligatorio":true}]', 'Actúa como abogado civilista especializado en liquidación de obligaciones colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Capital adeudado: {{capital_adeudado}}
- Fecha de constitución en mora: {{fecha_mora}}
- Fecha de corte para el cálculo: {{fecha_corte}}
- Tasa de interés pactada o legal aplicable: {{tasa_interes}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código de Comercio, art. 884 y ss. (intereses comerciales) y límites de la tasa de usura fijados por la Superintendencia Financiera.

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
2. Aplicar la tasa comercial pactada o, en su defecto, el interés bancario corriente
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

TONO: Técnico y numérico, con exactitud en las fechas.', 'Verifica la tasa de usura certificada vigente en la fecha de cálculo; un interés que la exceda puede ser reducido de oficio por el juez.', 'calculadoras', '2', '1', '2026-12-07 03:08:56');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-003', 'calculadoras', 'Calculadora de Liquidación Final de Contrato Laboral', 'Liquidación de prestaciones sociales al terminar el contrato', '[{"key":"salario_mensual","label":"Salario mensual del trabajador","obligatorio":true},{"key":"fechas_ingreso_retiro","label":"Fecha de ingreso y fecha de retiro","obligatorio":true},{"key":"salarios_variables","label":"Salarios variables o comisiones si aplica"},{"key":"vacaciones_pendientes","label":"Vacaciones pendientes por disfrutar"}]', 'Actúa como abogado laboralista especializado en liquidación de contratos de trabajo colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Salario mensual del trabajador: {{salario_mensual}}
- Fecha de ingreso y fecha de retiro: {{fechas_ingreso_retiro}}
- Salarios variables o comisiones si aplica: {{salarios_variables}}
- Vacaciones pendientes por disfrutar: {{vacaciones_pendientes}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Sustantivo del Trabajo sobre cesantías, intereses a las cesantías, prima de servicios y vacaciones proporcionales. Normas de apoyo a verificar: C.S.T. arts. 64 (indemnización por despido sin justa causa), 65 (indemnización moratoria), 127-128 (salario), 186 y 189 (vacaciones y compensación), 249 (cesantías) y 306 (prima de servicios); Ley 50 de 1990 art. 99; Ley 52 de 1975 (intereses a las cesantías).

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
1. Calcular cesantías proporcionales al tiempo trabajado
2. Calcular intereses sobre cesantías (12% anual proporcional)
3. Calcular prima de servicios proporcional al semestre trabajado
4. Calcular vacaciones proporcionales no disfrutadas
5. Consolidar el total neto a pagar

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (salario, fechas)
2. Cesantías e intereses
3. Prima de servicios proporcional
4. Vacaciones proporcionales
5. Total consolidado

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con desglose claro de cada concepto.', 'Si el salario incluyó pagos variables (comisiones, horas extra), la liquidación debe calcularse sobre el salario promedio del último año o del tiempo laborado si es menor; verifica la base salarial correcta.', 'calculadoras', '3', '1', '2026-12-07 03:08:56');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-004', 'calculadoras', 'Calculadora de Indemnización por Despido sin Justa Causa', 'Cálculo de indemnización por terminación unilateral del contrato', '[{"key":"tipo_contrato","label":"Tipo de contrato (término fijo o indefinido)","obligatorio":true},{"key":"salario","label":"Salario del trabajador","obligatorio":true},{"key":"tiempo_servicio","label":"Tiempo de servicio","obligatorio":true},{"key":"tiempo_restante","label":"Tiempo restante del contrato si es a término fijo"}]', 'Actúa como abogado laboralista especializado en indemnizaciones por terminación de contrato colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Tipo de contrato (término fijo o indefinido): {{tipo_contrato}}
- Salario del trabajador: {{salario}}
- Tiempo de servicio: {{tiempo_servicio}}
- Tiempo restante del contrato si es a término fijo: {{tiempo_restante}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Sustantivo del Trabajo, art. 64 (indemnización por terminación unilateral sin justa causa).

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
1. Determinar la fórmula aplicable según el tipo de contrato (fijo: valor de los salarios faltantes; indefinido: escala según antigüedad)
2. Aplicar la escala legal correspondiente al salario del trabajador (si devenga más o menos de 10 SMLMV)
3. Calcular el monto total de la indemnización
4. Presentar el detalle del cálculo paso a paso

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada
2. Fórmula aplicable según tipo de contrato
3. Cálculo detallado
4. Monto total de la indemnización

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico.', 'La escala de indemnización para contrato a término indefinido varía según si el trabajador devenga más o menos de 10 salarios mínimos legales mensuales vigentes; verifica el salario exacto frente a este umbral.', 'calculadoras', '4', '1', '2026-12-07 03:08:56');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-005', 'calculadoras', 'Calculadora de Indemnización Moratoria por Prestaciones Sociales', 'Sanción moratoria del art. 65 CST por pago tardío', '[{"key":"salario_diario","label":"Salario diario del trabajador","obligatorio":true},{"key":"fecha_terminacion","label":"Fecha de terminación del contrato","obligatorio":true},{"key":"fecha_pago","label":"Fecha de pago efectivo de la liquidación","obligatorio":true},{"key":"buena_fe","label":"Buena o mala fe alegada del empleador"}]', 'Actúa como abogado laboralista especializado en sanciones moratorias colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Salario diario del trabajador: {{salario_diario}}
- Fecha de terminación del contrato: {{fecha_terminacion}}
- Fecha de pago efectivo de la liquidación: {{fecha_pago}}
- Buena o mala fe alegada del empleador: {{buena_fe}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Sustantivo del Trabajo, art. 65 (indemnización moratoria de un día de salario por cada día de retardo).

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
1. Calcular el número de días transcurridos entre la terminación del contrato y el pago efectivo
2. Multiplicar los días de retardo por el salario diario del trabajador
3. Advertir sobre la posible moderación judicial si el empleador actuó de buena fe
4. Presentar el total de la indemnización moratoria calculada

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada
2. Días de retardo
3. Cálculo día por día o total
4. Advertencia sobre buena fe
5. Total de la indemnización

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico.', 'Después de 24 meses de mora, la jurisprudencia ha establecido que la sanción se calcula de forma diferente (intereses moratorios comerciales en lugar del día de salario); verifica el periodo exacto de mora.', 'calculadoras', '5', '1', '2026-12-07 03:08:56');
