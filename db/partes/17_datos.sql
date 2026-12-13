insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-006', 'calculadoras', 'Calculadora de Cuota Alimentaria Proporcional', 'Estimación de cuota alimentaria según proporcionalidad', '[{"key":"ingresos_obligado","label":"Ingresos del obligado alimentario","obligatorio":true},{"key":"gastos_menor","label":"Gastos totales estimados del menor (educación, salud, vivienda, recreación)","obligatorio":true},{"key":"num_hijos","label":"Número de hijos si hay más de uno"},{"key":"ingresos_otro_progenitor","label":"Ingresos del otro progenitor si aplica"}]', 'Actúa como abogado de familia especializado en fijación de cuotas alimentarias colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Ingresos del obligado alimentario: {{ingresos_obligado}}
- Gastos totales estimados del menor (educación, salud, vivienda, recreación): {{gastos_menor}}
- Número de hijos si hay más de uno: {{num_hijos}}
- Ingresos del otro progenitor si aplica: {{ingresos_otro_progenitor}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Civil sobre proporcionalidad de la obligación alimentaria según la capacidad económica del obligado y las necesidades del alimentado. Normas de apoyo a verificar: C.G.P. art. 397 (proceso de alimentos: fijación, aumento, disminución); Ley 1098 de 2006 arts. 24 y 129; C.C. art. 419 (tasación según capacidad del deudor y circunstancias domésticas).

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
1. Sumar el total de gastos mensuales estimados del menor
2. Determinar el porcentaje de ingresos del obligado que resulta razonable destinar a alimentos
3. Distribuir proporcionalmente si hay más de un hijo o si ambos progenitores deben contribuir
4. Presentar un rango de cuota razonable, no una cifra única y rígida

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada
2. Gastos totales del menor
3. Porcentaje sugerido sobre ingresos
4. Rango de cuota alimentaria propuesto

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico, pero con sensibilidad hacia el interés superior del menor.', 'La cuota alimentaria no tiene una fórmula matemática rígida en la ley colombiana; el resultado es siempre una estimación orientativa sujeta a la valoración final del juez o de la conciliación entre las partes.', 'calculadoras', '6', '1', '2026-12-07 03:08:57');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-007', 'calculadoras', 'Calculadora de Liquidación de Sociedad Conyugal', 'Partición de bienes sociales al disolverse el matrimonio', '[{"key":"bienes_sociales","label":"Inventario de bienes sociales con su valor comercial","obligatorio":true},{"key":"bienes_propios","label":"Inventario de bienes propios de cada cónyuge"},{"key":"pasivos_sociales","label":"Pasivos sociales a deducir","obligatorio":true},{"key":"recompensas","label":"Recompensas a favor de alguno de los cónyuges"}]', 'Actúa como abogado de familia especializado en liquidación de sociedad conyugal colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Inventario de bienes sociales con su valor comercial: {{bienes_sociales}}
- Inventario de bienes propios de cada cónyuge: {{bienes_propios}}
- Pasivos sociales a deducir: {{pasivos_sociales}}
- Recompensas a favor de alguno de los cónyuges: {{recompensas}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Civil, arts. 1820 y ss. sobre liquidación de la sociedad conyugal y el haber líquido partible por mitades.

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
1. Sumar el activo social bruto (solo bienes adquiridos durante el matrimonio a título oneroso)
2. Restar los pasivos sociales para obtener el haber social líquido
3. Ajustar por recompensas si alguno de los cónyuges aportó bienes propios en beneficio de la sociedad
4. Dividir el resultado final por mitades entre los cónyuges

ESTRUCTURA DEL DOCUMENTO:
1. Inventario de activos y pasivos sociales
2. Cálculo del haber líquido partible
3. Ajuste por recompensas si aplica
4. Cuota final de cada cónyuge

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con foco en distinguir bienes propios de bienes sociales.', 'Los bienes adquiridos antes del matrimonio o recibidos por herencia o donación durante el matrimonio son propios y no entran en la partición; verifica cuidadosamente el origen de cada bien antes de incluirlo en el cálculo.', 'calculadoras', '7', '1', '2026-12-07 03:08:57');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-008', 'calculadoras', 'Calculadora de Costas Procesales y Agencias en Derecho', 'Liquidación de costas y agencias en derecho', '[{"key":"gastos_procesales","label":"Gastos procesales soportados con factura (peritajes, notificaciones, copias)","obligatorio":true},{"key":"cuantia","label":"Cuantía del proceso","obligatorio":true},{"key":"instancias","label":"Instancias surtidas (primera, segunda, casación)"},{"key":"complejidad","label":"Complejidad del asunto"}]', 'Actúa como abogado procesalista especializado en liquidación de costas colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Gastos procesales soportados con factura (peritajes, notificaciones, copias): {{gastos_procesales}}
- Cuantía del proceso: {{cuantia}}
- Instancias surtidas (primera, segunda, casación): {{instancias}}
- Complejidad del asunto: {{complejidad}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código General del Proceso, arts. 365 y 366, y tarifas orientativas de agencias en derecho según el Consejo Superior de la Judicatura.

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
1. Sumar los gastos procesales debidamente soportados con factura o recibo
2. Estimar las agencias en derecho conforme a tarifas orientativas según cuantía y complejidad
3. Diferenciar el cálculo si hubo más de una instancia procesal
4. Presentar el total estimado de costas a favor de la parte vencedora

ESTRUCTURA DEL DOCUMENTO:
1. Gastos procesales soportados
2. Agencias en derecho estimadas
3. Total por instancia si aplica
4. Total consolidado de costas

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico.', 'Solo los gastos con soporte documental idóneo son incluidos en la liquidación; los estimados sin factura pueden ser objetados y rechazados por la contraparte.', 'calculadoras', '8', '1', '2026-12-07 03:08:57');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-009', 'calculadoras', 'Calculadora de Reajuste de Canon de Arrendamiento (IPC)', 'Cálculo de nuevo canon según IPC certificado', '[{"key":"canon_vigente","label":"Canon de arrendamiento vigente","obligatorio":true},{"key":"fecha_reajuste","label":"Fecha del último reajuste","obligatorio":true},{"key":"ipc","label":"Porcentaje de IPC certificado por el DANE del periodo","obligatorio":true},{"key":"periodicidad","label":"Periodicidad del reajuste pactada (anual, semestral)"}]', 'Actúa como abogado civilista especializado en contratos de arrendamiento colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Canon de arrendamiento vigente: {{canon_vigente}}
- Fecha del último reajuste: {{fecha_reajuste}}
- Porcentaje de IPC certificado por el DANE del periodo: {{ipc}}
- Periodicidad del reajuste pactada (anual, semestral): {{periodicidad}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Ley 820 de 2003 (arrendamiento de vivienda urbana, tope de reajuste según IPC del año anterior) y libertad contractual para inmuebles comerciales.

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
1. Aplicar el porcentaje de IPC certificado por el DANE al canon vigente
2. Calcular el nuevo canon resultante tras el reajuste
3. Verificar si el inmueble es de vivienda urbana (con tope legal del IPC) o comercial (libertad de pacto)
4. Presentar el nuevo valor del canon y la fecha desde la cual aplica

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada
2. Porcentaje de IPC aplicado
3. Nuevo canon calculado
4. Fecha de aplicación
5. Advertencia sobre el tope legal si aplica

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico.', 'Para vivienda urbana, el reajuste anual no puede exceder el 100% del incremento del IPC del año anterior conforme a la Ley 820 de 2003; para inmuebles comerciales el porcentaje depende de lo pactado en el contrato.', 'calculadoras', '9', '1', '2026-12-07 03:08:57');
