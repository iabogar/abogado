insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-024', 'calculadoras', 'Calculadora de Intereses Bancario Corriente (IBC)', 'Cálculo de intereses al tasa de interés bancario corriente certificada', '[{"key":"capital","label":"Capital sobre el cual se calculan intereses","obligatorio":true},{"key":"fecha_inicio","label":"Fecha de inicio del cálculo","obligatorio":true},{"key":"fecha_corte","label":"Fecha de corte","obligatorio":true},{"key":"tasa_ibc","label":"Tasa de interés bancario corriente certificada por la Superfinanciera","obligatorio":true}]', 'Actúa como abogado civilista especializado en obligaciones financieras colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Capital sobre el cual se calculan intereses: {{capital}}
- Fecha de inicio del cálculo: {{fecha_inicio}}
- Fecha de corte: {{fecha_corte}}
- Tasa de interés bancario corriente certificada por la Superfinanciera: {{tasa_ibc}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código de Comercio, art. 884 (interés bancario corriente como tasa supletoria en obligaciones comerciales). Certificaciones trimestrales de la Superintendencia Financiera de Colombia.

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
1. Calcular el número exacto de días entre la fecha de inicio y la fecha de corte 2. Aplicar la tasa de interés bancario corriente certificada por la Superfinanciera para el periodo correspondiente 3. Calcular los intereses causados usando la fórmula: Capital × Tasa × Días / 360 4. Presentar el total de intereses causados

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (capital, fechas, tasa IBC) 2. Número de días 3. Fórmula aplicada 4. Total de intereses causados 5. Fuente y fecha de la tasa certificada

ENTREGA FINAL (en este orden): A) Datos de entrada y supuestos. B) Cálculo paso a paso en tabla y resultado final. C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con precisión en la fuente de la tasa.', 'La tasa de interés bancario corriente es certificada trimestralmente por la Superintendencia Financiera; usa la tasa exacta correspondiente al trimestre en que se causaron los intereses, no un promedio.', 'calculadoras', '10', '1', '2026-12-07 22:53:50');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('ia-93463971-434c-4452-b4c2-a54451d9171f', '102', 'Derecho Administrativo', '¿Te cambiaron de cargo sin avisar? Lo que debes saber', '🏛 Si eres empleado de carrera, el Consejo de Estado ha reconocido que tienes estabilidad laboral reforzada: no pueden retirarte sino por causas taxativas.

⚠ Un cambio de cargo sin aviso no siempre es legal o ilegal. Depende de tu vinculación y de si afecta tus condiciones, así que verifica la regla vigente.

📌 Puedes presentar un derecho de petición, de forma respetuosa, para pedir que te expliquen por escrito el motivo del cambio y quién lo ordenó.

🔎 Si el cambio afecta tus derechos fundamentales y no hay otro medio de defensa, la tutela podría ser una vía de protección. Cada caso se evalúa de forma particular.

⏳ Consejo: guarda todos los documentos, correos electrónicos, memorandos y resoluciones relacionados con el cambio, y busca asesoría jurídica antes de firmar o aceptar cualquier modificación.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T21:29:21.140Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('ia-b481b3e2-8af6-44dd-be87-07736be1dc0b', '101', 'Derecho Administrativo', '¿Te enteraste de un despido masivo en tu entidad? Conoce tus derechos', '🏛 Si eres empleado público de carrera, el Consejo de Estado ha dicho que tienes derecho a estabilidad laboral reforzada.

🚫 En general, no pueden retirarte del cargo sino por causas taxativas, es decir, las que la ley establece de forma expresa.

🧾 Pide por escrito, con un derecho de petición, que te expliquen los motivos de tu retiro. Es un derecho fundamental y te sirve como soporte.

⚠ Si sientes que se están vulnerando tus derechos fundamentales y no tienes otro medio de defensa, la tutela puede ser una opción. Verifica cada caso.

🔎 Consejo: guarda tu contrato, tus comunicaciones y cualquier notificación de la entidad, y consulta con un abogado laboral o administrativo antes de firmar algo.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T21:15:49.537Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-001', '1', 'Despidos y derechos laborales', '¿Te despidieron sin justa causa? Esto es lo que debes revisar', 'Si te despidieron sin una causa justa, puedes tener derecho a una indemnización además de tu liquidación.
✅ La justa causa debe estar escrita en la carta de despido.
✅ El valor depende del tipo de contrato, tu salario y el tiempo trabajado.
✅ Guarda tu contrato, desprendibles y la carta.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:45.497Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-002', '2', 'Despidos y derechos laborales', 'Lo que te deben pagar cuando termina tu contrato', 'Al terminar tu contrato, sea cual sea la causa, te deben pagar:
💰 Salarios pendientes
💰 Cesantías e intereses
💰 Prima de servicios proporcional
💰 Vacaciones pendientes
Revisa tu liquidación con calma antes de firmar. Si algo no cuadra, pregunta.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:46.007Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-003', '3', 'Despidos y derechos laborales', 'Cesantías: lo que tu empleador debe hacer cada año', 'Las cesantías equivalen, en general, a un mes de salario por año trabajado.
📅 Tu empleador debe consignarlas en tu fondo antes del 14 de febrero.
⚠ Si no lo hace, puede deber una sanción por cada día de retraso.
Consulta tu fondo y verifica que te las hayan consignado.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:46.230Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-004', '4', 'Despidos y derechos laborales', 'Prima de servicios: ¿te la están pagando bien?', 'La prima es un pago adicional que, en general, equivale a 15 días de salario por semestre.
📅 Se paga a más tardar el 30 de junio y el 20 de diciembre.
Si trabajaste menos de un semestre, te corresponde la parte proporcional.
Revisa tus desprendibles.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:46.457Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-005', '5', 'Despidos y derechos laborales', 'Vacaciones: tus derechos que muchos desconocen', 'Por cada año trabajado tienes derecho a 15 días hábiles de vacaciones remuneradas.
🌴 Lo normal es que las disfrutes, no que te las paguen en dinero.
🌴 La compensación en dinero solo aplica a una parte de ellas.
Si nunca las has tomado, pregunta cómo estás.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:46.712Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-006', '6', 'Despidos y derechos laborales', 'Embarazo y trabajo: lo que debes saber', 'Si estás embarazada o en periodo de lactancia, la ley te da una protección especial frente al despido.
🤰 Un despido en esa situación puede tener consecuencias para el empleador.
🤰 Tienes derecho a licencia de maternidad.
No firmes renuncias bajo presión.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:46.933Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-007', '7', 'Despidos y derechos laborales', '¿No firmaste contrato? Igual puedes tener derechos', 'El contrato de trabajo no necesita estar escrito para existir.
Si trabajas para alguien, cumples órdenes y recibes un pago, puede existir una relación laboral aunque nunca hayas firmado nada.
📌 Guarda mensajes, fotos, comprobantes de pago y horarios que lo prueben.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:47.126Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-008', '8', 'Despidos y derechos laborales', '¿Contrato de prestación de servicios o contrato laboral?', 'Muchas personas firman ''prestación de servicios'' pero trabajan como empleados: horario fijo, jefe que da órdenes y herramientas del empleador.
Cuando la realidad es laboral, la ley da prioridad a la realidad sobre el papel.
Si te pasa, no te quedes con la duda.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:47.343Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-009', '9', 'Despidos y derechos laborales', 'Horas extra y recargos: ¿te las pagan?', 'Trabajar horas extra, de noche, domingos o festivos suele pagarse con recargo.
⏰ Anota tus horarios reales cada semana.
⏰ Compara tu desprendible con las horas trabajadas.
Los porcentajes han cambiado con las reformas; verifica los vigentes.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:47.560Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-010', '10', 'Despidos y derechos laborales', '¿Tu empleador no te afilió a seguridad social?', 'Tu empleador debe afiliarte a salud, pensión y riesgos laborales desde el primer día.
Si no lo hizo, tu salud y tu pensión pueden verse afectadas.
✅ Pide tu historia laboral y revisa tus cotizaciones.
✅ Guarda los desprendibles que muestren los aportes.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:47.777Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-011', '11', 'Despidos y derechos laborales', 'Enfermedad o incapacidad: ¿pueden despedirte?', 'Si tienes una condición de salud que limita tu trabajo, la ley ofrece una protección reforzada frente al despido.
En esos casos, el empleador normalmente necesita autorización previa del Ministerio de Trabajo.
Guarda tus incapacidades e historia clínica relacionada.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:47.985Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-012', '12', 'Despidos y derechos laborales', 'Antes de firmar tu liquidación, lee esto', 'Al firmar tu liquidación o un acuerdo de terminación podrías renunciar a reclamos futuros.
🔎 Revisa que incluya cesantías, intereses, prima y vacaciones.
🔎 Verifica el salario con el que calcularon.
🔎 Pide la copia firmada.
Si algo no cuadra, consulta antes de firmar.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:48.195Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-013', '13', 'Pensión', '¿Cuándo te puedes pensionar? Depende de tu caso', 'Para pensionarte se exige una edad y un número de semanas cotizadas, y eso depende de tu régimen y de la ley que te aplique.
Con las reformas, las reglas han cambiado.
📌 Lo primero: pide tu historia laboral.
📌 Lo segundo: revisa cuántas semanas tienes.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:48.420Z');
