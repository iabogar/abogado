insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-021', 'calculadoras', 'Calculadora de Horas Extras y Recargos Nocturnos', 'Liquidación de horas extras diurnas, nocturnas, dominicales y festivas', '[{"key":"salario_mensual","label":"Salario mensual del trabajador","obligatorio":true},{"key":"horas_extras_diurnas","label":"Número de horas extras diurnas trabajadas","obligatorio":true},{"key":"horas_extras_nocturnas","label":"Número de horas extras nocturnas trabajadas","obligatorio":true},{"key":"horas_dominicales_festivas","label":"Número de horas trabajadas en domingo o festivo"},{"key":"recargo_nocturno","label":"Horas ordinarias trabajadas en horario nocturno (6pm-6am)"}]', 'Actúa como abogado laboralista especializado en liquidación salarial colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Salario mensual del trabajador: {{salario_mensual}}
- Número de horas extras diurnas trabajadas: {{horas_extras_diurnas}}
- Número de horas extras nocturnas trabajadas: {{horas_extras_nocturnas}}
- Número de horas trabajadas en domingo o festivo: {{horas_dominicales_festivas}}
- Horas ordinarias trabajadas en horario nocturno (6pm-6am): {{recargo_nocturno}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Sustantivo del Trabajo, arts. 161 (jornada máxima), 162 (horas extras), 163 (recargo nocturno del 35%), 179 (trabajo dominical y festivo con recargo del 75% o compensación). Decreto Ley 2150 de 1995.

CRITERIOS EXPERTOS DE LA RAMA (CÁLCULOS):
Expón la fórmula y las variables con su fuente y fecha (salario mínimo, IPC, UVT, tasas certificadas).
Presenta el cálculo paso a paso en tabla y verifica el resultado con un segundo método.

LISTA DE CONTROL TÉCNICO (aplícala internamente y refleja el resultado en el texto):
Variables, fuentes y fecha de cada índice o tasa.
Fórmula explícita y cálculo paso a paso en tabla.
Verificación cruzada con un segundo método y análisis de sensibilidad.
Advertencia de confirmar valores oficiales vigentes.

PROTOCOLO DE TRABAJO:
Si falta información esencial, hazme hasta 5 preguntas y espera mi respuesta; si no, continúa.
Elabora el resultado completo y verifícalo contra la lista de control antes de entregarlo.

TAREA ESPECÍFICA:
1. Calcular el valor de la hora ordinaria (salario / 240) 2. Calcular horas extras diurnas con recargo del 25% 3. Calcular horas extras nocturnas con recargo del 75% (35% nocturno + 50% extra) 4. Calcular trabajo dominical/festivo con recargo del 75% o compensación 5. Calcular recargo nocturno ordinario del 35% 6. Consolidar el total de recargos

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (salario, horas) 2. Valor de la hora ordinaria 3. Horas extras diurnas (25%) 4. Horas extras nocturnas (75%) 5. Trabajo dominical/festivo (75%) 6. Recargo nocturno ordinario (35%) 7. Total consolidado

ENTREGA FINAL (en este orden): A) Datos de entrada y supuestos. B) Cálculo paso a paso en tabla y resultado final. C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con desglose claro de cada recargo.', 'Las horas extras nocturnas acumulan el recargo nocturno (35%) más el recargo por hora extra (50%), totalizando 75% sobre el valor de la hora ordinaria. Verifica si el trabajador tiene pacto de compensación de dominicales con días de descanso.', 'calculadoras', '7', '1', '2026-12-07 22:53:49');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-022', 'calculadoras', 'Calculadora de Liquidación de Contrato de Obra o Labor', 'Liquidación al terminar un contrato de trabajo por obra o labor determinada', '[{"key":"salario","label":"Salario pactado","obligatorio":true},{"key":"fecha_inicio","label":"Fecha de inicio del contrato","obligatorio":true},{"key":"fecha_terminacion","label":"Fecha de terminación de la obra o labor","obligatorio":true},{"key":"vacaciones_pendientes","label":"Vacaciones pendientes por disfrutar"},{"key":"indemnizacion","label":"¿Hubo terminación anticipada sin justa causa?"}]', 'Actúa como abogado laboralista especializado en contratos de obra o labor colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Salario pactado: {{salario}}
- Fecha de inicio del contrato: {{fecha_inicio}}
- Fecha de terminación de la obra o labor: {{fecha_terminacion}}
- Vacaciones pendientes por disfrutar: {{vacaciones_pendientes}}
- ¿Hubo terminación anticipada sin justa causa?: {{indemnizacion}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Sustantivo del Trabajo, arts. 45 (contrato de obra o labor), 64 (indemnización por terminación anticipada sin justa causa), 186 y 189 (vacaciones), 249 (cesantías), 306 (prima de servicios).

CRITERIOS EXPERTOS DE LA RAMA (CÁLCULOS):
Expón la fórmula y las variables con su fuente y fecha (salario mínimo, IPC, UVT, tasas certificadas).
Presenta el cálculo paso a paso en tabla y verifica el resultado con un segundo método.

LISTA DE CONTROL TÉCNICO (aplícala internamente y refleja el resultado en el texto):
Variables, fuentes y fecha de cada índice o tasa.
Fórmula explícita y cálculo paso a paso en tabla.
Verificación cruzada con un segundo método y análisis de sensibilidad.
Advertencia de confirmar valores oficiales vigentes.

PROTOCOLO DE TRABAJO:
Si falta información esencial, hazme hasta 5 preguntas y espera mi respuesta; si no, continúa.
Elabora el resultado completo y verifícalo contra la lista de control antes de entregarlo.

TAREA ESPECÍFICA:
1. Calcular el tiempo efectivo de servicios desde el inicio hasta la terminación de la obra 2. Calcular cesantías proporcionales al tiempo trabajado 3. Calcular intereses sobre cesantías (12% anual proporcional) 4. Calcular prima de servicios proporcional 5. Calcular vacaciones proporcionales si aplica 6. Calcular indemnización si hubo terminación anticipada sin justa causa (art. 64 CST) 7. Consolidar el total

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (salario, fechas) 2. Tiempo de servicios 3. Cesantías e intereses 4. Prima proporcional 5. Vacaciones proporcionales 6. Indemnización si aplica 7. Total consolidado

ENTREGA FINAL (en este orden): A) Datos de entrada y supuestos. B) Cálculo paso a paso en tabla y resultado final. C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con desglose de cada concepto.', 'En el contrato de obra o labor, la terminación natural (al concluir la obra) no genera indemnización; solo opera el art. 64 CST si el empleador termina anticipadamente sin justa causa antes de que se complete la obra.', 'calculadoras', '8', '1', '2026-12-07 22:53:50');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-023', 'calculadoras', 'Calculadora de Actualización de Deudas en UVT', 'Conversión y actualización de valores expresados en UVT a pesos colombianos', '[{"key":"valor_uvt","label":"Valor en UVT a convertir","obligatorio":true},{"key":"valor_uvt_vigente","label":"Valor de la UVT vigente en pesos","obligatorio":true},{"key":"valor_uvt_historico","label":"Valor de la UVT en la fecha del hecho si aplica"},{"key":"tipo_obligacion","label":"Tipo de obligación (sanción, impuesto, costo procesal)"}]', 'Actúa como abogado tributarista especializado en actualización de obligaciones fiscales colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Valor en UVT a convertir: {{valor_uvt}}
- Valor de la UVT vigente en pesos: {{valor_uvt_vigente}}
- Valor de la UVT en la fecha del hecho si aplica: {{valor_uvt_historico}}
- Tipo de obligación (sanción, impuesto, costo procesal): {{tipo_obligacion}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Estatuto Tributario, art. 868 (valor de la UVT). La UVT se ajusta anualmente según la variación del IPC del año anterior. Para sanciones y costos procesales se usa la UVT vigente en el año de la liquidación.

CRITERIOS EXPERTOS DE LA RAMA (CÁLCULOS):
Expón la fórmula y las variables con su fuente y fecha (salario mínimo, IPC, UVT, tasas certificadas).
Presenta el cálculo paso a paso en tabla y verifica el resultado con un segundo método.

LISTA DE CONTROL TÉCNICO (aplícala internamente y refleja el resultado en el texto):
Variables, fuentes y fecha de cada índice o tasa.
Fórmula explícita y cálculo paso a paso en tabla.
Verificación cruzada con un segundo método y análisis de sensibilidad.
Advertencia de confirmar valores oficiales vigentes.

PROTOCOLO DE TRABAJO:
Si falta información esencial, hazme hasta 5 preguntas y espera mi respuesta; si no, continúa.
Elabora el resultado completo y verifícalo contra la lista de control antes de entregarlo.

TAREA ESPECÍFICA:
1. Identificar el valor expresado en UVT 2. Determinar la UVT aplicable (vigente o histórica según el tipo de obligación) 3. Convertir el valor de UVT a pesos colombianos 4. Si aplica, actualizar el valor histórico a pesos corrientes usando IPC 5. Presentar el valor final en pesos

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (valor UVT, UVT vigente, tipo de obligación) 2. UVT aplicable 3. Conversión a pesos 4. Actualización con IPC si aplica 5. Valor final en pesos

ENTREGA FINAL (en este orden): A) Datos de entrada y supuestos. B) Cálculo paso a paso en tabla y resultado final. C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico.', 'El valor de la UVT se fija anualmente por el Gobierno Nacional; para el año 2026 verifica el valor oficial publicado en el Diario Oficial. Las sanciones se liquidan con la UVT del año en que se comete la infracción.', 'calculadoras', '9', '1', '2026-12-07 22:53:50');
