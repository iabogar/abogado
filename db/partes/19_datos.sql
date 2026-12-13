insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-014', 'calculadoras', 'Calculadora de Expensas Comunes en Mora (Propiedad Horizontal)', 'Liquidación de cuotas de administración en mora', '[{"key":"cuota_administracion","label":"Cuota de administración mensual","obligatorio":true},{"key":"meses_adeudados","label":"Meses adeudados","obligatorio":true},{"key":"tasa_mora","label":"Tasa de interés de mora fijada en el reglamento de propiedad horizontal","obligatorio":true},{"key":"multas","label":"Multas o sanciones adicionales del reglamento si aplican"}]', 'Actúa como abogado especializado en propiedad horizontal colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Cuota de administración mensual: {{cuota_administracion}}
- Meses adeudados: {{meses_adeudados}}
- Tasa de interés de mora fijada en el reglamento de propiedad horizontal: {{tasa_mora}}
- Multas o sanciones adicionales del reglamento si aplican: {{multas}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Ley 675 de 2001 (régimen de propiedad horizontal) sobre liquidación de expensas comunes en mora e intereses conforme al reglamento interno.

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
1. Sumar el total de cuotas de administración adeudadas por el periodo de mora
2. Aplicar la tasa de interés de mora fijada en el reglamento de propiedad horizontal (sin exceder el límite legal de usura)
3. Sumar multas o sanciones adicionales previstas en el reglamento si corresponden
4. Presentar el total consolidado adeudado por el propietario moroso

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada
2. Cuotas adeudadas
3. Intereses de mora calculados
4. Multas adicionales si aplican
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

TONO: Técnico y numérico.', 'La tasa de interés de mora fijada en el reglamento de propiedad horizontal no puede exceder el límite legal de usura vigente; verifica este tope antes de aplicar la tasa reglamentaria al cálculo.', 'calculadoras', '14', '1', '2026-12-07 03:08:58');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-015', 'calculadoras', 'Calculadora de Prescripción de la Acción Penal', 'Cálculo del término de prescripción de la acción penal según la pena máxima del delito', '[{"key":"pena_maxima","label":"Pena máxima del delito (en años)","obligatorio":true},{"key":"fecha_hecho","label":"Fecha de comisión del hecho punible","obligatorio":true},{"key":"causal_interrupcion","label":"Causales de interrupción de la prescripción si aplican (auto de apertura, indagatoria, etc.)"},{"key":"causal_suspension","label":"Causales de suspensión de la prescripción si aplican"}]', 'Actúa como abogado penalista especializado en extinción de la acción penal colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Pena máxima del delito (en años): {{pena_maxima}}
- Fecha de comisión del hecho punible: {{fecha_hecho}}
- Causales de interrupción de la prescripción si aplican (auto de apertura, indagatoria, etc.): {{causal_interrupcion}}
- Causales de suspensión de la prescripción si aplican: {{causal_suspension}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Penal, arts. 93 y 94 (prescripción de la acción penal). La prescripción opera en término igual a la pena máxima del delito, pero nunca inferior a 3 años ni superior a 20. Se interrumpe con auto de apertura de investigación, indagatoria o imputación. Se suspende en casos específicos como extradición o ausencia del procesado.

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
1. Determinar la pena máxima del delito según el tipo penal 2. Calcular el término de prescripción (igual a la pena máxima, con mínimos y máximos legales) 3. Identificar causales de interrupción o suspensión si aplican 4. Calcular la fecha en que opera la prescripción descontando periodos interrumpidos o suspendidos 5. Determinar si la acción penal está prescrita a la fecha de consulta

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (pena máxima, fecha del hecho) 2. Término de prescripción aplicable 3. Causales de interrupción/suspensión si existen 4. Fecha de prescripción calculada 5. Conclusión sobre la extinción de la acción penal

ENTREGA FINAL (en este orden): A) Datos de entrada y supuestos. B) Cálculo paso a paso en tabla y resultado final. C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y preciso, con rigor en el cómputo de términos penales.', 'La prescripción de la acción penal es de orden público y puede ser declarada de oficio por el juez en cualquier estado del proceso; verifica cuidadosamente las causales de interrupción y suspensión, pues alteran el cómputo.', 'calculadoras', '1', '1', '2026-12-07 22:53:48');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-016', 'calculadoras', 'Calculadora de Dosis Personal (Criterios de Policía y Fiscalía)', 'Evaluación orientativa de cantidades según tablas de dosis personal', '[{"key":"sustancia","label":"Tipo de sustancia (marihuana, cocaína, heroína, etc.)","obligatorio":true},{"key":"cantidad_gramos","label":"Cantidad en gramos","obligatorio":true},{"key":"contexto","label":"Contexto de la aprehensión (portación, consumo, tenencia)"}]', 'Actúa como abogado penalista especializado en derecho penal económico y drogas colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Tipo de sustancia (marihuana, cocaína, heroína, etc.): {{sustancia}}
- Cantidad en gramos: {{cantidad_gramos}}
- Contexto de la aprehensión (portación, consumo, tenencia): {{contexto}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Ley 30 de 1986 (Estatuto Nacional de Estupefacientes), art. 49 (dosis personal). Resoluciones de la Ministerio de Salud y Corte Constitucional (Sentencia C-221 de 1994) sobre despenalización del porte de dosis personal. Tablas de referencia de la Fiscalía General de la Nación.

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
1. Identificar la sustancia y su cantidad en gramos 2. Comparar con las tablas de dosis personal vigentes (Fiscalía/MinSalud) 3. Determinar si la cantidad está dentro del rango de dosis personal o excede el umbral 4. Analizar el contexto de la aprehensión (consumo personal vs. tráfico) 5. Presentar la conclusión sobre la posible despenalización

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (sustancia, cantidad, contexto) 2. Tabla de referencia de dosis personal 3. Comparación con el umbral legal 4. Análisis del contexto 5. Conclusión orientativa

ENTREGA FINAL (en este orden): A) Datos de entrada y supuestos. B) Cálculo paso a paso en tabla y resultado final. C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico, con prudencia y advertencia expresa sobre el carácter orientativo.', 'Este cálculo es meramente orientativo; la determinación final sobre dosis personal corresponde al juez, quien valora el contexto completo. Las tablas de referencia pueden ser actualizadas por el MinSalud; verifica la versión vigente.', 'calculadoras', '2', '1', '2026-12-07 22:53:48');
