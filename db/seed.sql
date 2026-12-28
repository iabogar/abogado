-- Datos base de IAbogados (actualizados desde la base anterior, diciembre 2026).
-- Glosario, términos procesales, plantillas, prompts y kits de marketing quedan con verificado = 0:
-- deben ser revisados por un abogado antes de presentarlos como confiables.

INSERT INTO planes (id,nombre,descripcion,precio_mensual,max_expedientes,max_llamadas_ia,max_fases_ia,features,activo) VALUES
('free','Free','Para abogados que empiezan',0,3,5,5,'3 expedientes, 5 consultas IA al mes',1),
('pro','Pro','Para abogados independientes',49900,20,100,50,'20 expedientes, 100 consultas IA al mes',1),
('premium','Premium','Para bufetes y equipos',149900,100,500,200,'100 expedientes, 500 consultas IA al mes',1);

insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('0c43df7e-794c-47f7-ad5e-c7ea93906777', 'Bloque de Constitucionalidad', 'Conjunto de normas y principios que, sin estar formalmente en el texto constitucional, tienen rango constitucional por remisión expresa de la Constitución o por ser parte del corpus iuris de derechos humanos. Incluye tratados internacionales de derechos humanos ratificados por Colombia.', 'Constitucional', 'Bloque constitucional, Corpus constitucional, Normas de rango constitucional', null, '2026-12-07 22:11:04');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('134cef08-ab0a-4cc0-a8c2-935fad1585bb', 'Control de Constitucionalidad', 'Mecanismo de verificación de la conformidad de las normas jurídicas con la Constitución Política. En Colombia lo ejerce principalmente la Corte Constitucional mediante la acción pública de inconstitucionalidad y la revisión de tutelas.', 'Constitucional', 'Control constitucional, Revisión constitucional, Fiscalización constitucional', null, '2026-12-07 22:11:05');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('199005d1-89f7-4c2e-bf08-f86a56b5cc94', 'Estado de Cosas Inconstitucional', 'Declaración judicial que reconoce la existencia de una violación masiva y sistemática de derechos fundamentales, donde las estructuras institucionales son insuficientes para protegerlos. Genera órdenes estructurales al Estado para implementar políticas públicas integrales.', 'Constitucional', 'ECI, Inconstitucionalidad estructural, Violación sistemática de derechos', null, '2026-12-07 22:11:05');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('36dac01c-6ba8-4f3c-bd93-1c255c0bc7f8', 'Estabilidad Laboral Reforzada', 'Protección especial contra el despido que gozan trabajadores en situación de vulnerabilidad: madres en estado de embarazo o lactancia, personas con discapacidad, trabajadores con enfermedades graves, fuero sindical, y trabajadores próximos a pensionarse. Requiere permiso del Ministerio del Trabajo para despedir.', 'Laboral', 'Fuero de estabilidad, Protección contra despido, Estabilidad laboral especial', null, '2026-12-07 22:11:08');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('44f0fbf9-a5c3-4087-88de-d129ef4bac87', 'Persona Jurídica', 'Ente ficticio creado por la ley o por voluntad de las personas, con capacidad para ser sujeto de derechos y obligaciones. Puede ser de derecho público (Estado, municipios) o privado (sociedades comerciales, asociaciones, fundaciones). Tiene patrimonio propio distinto al de sus miembros.', 'Comercial', 'Ente jurídico, Sociedad, Persona moral', null, '2026-12-07 22:11:10');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('60a1796f-aed4-49a0-a26e-3798fdca004f', 'Principio de Legalidad', 'Principio fundamental del derecho penal que establece que nadie puede ser juzgado ni sancionado por conductas que no estén descritas expresamente en la ley como delito. Implica prohibición de analogía in malam partem, irretroactividad de la ley penal desfavorable y taxatividad de los tipos penales.', 'Penal', 'Nullum crimen sine lege, Reserva legal penal, Taxatividad', null, '2026-12-07 22:11:06');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('63c67805-3166-443f-9984-5bb5afb3bd8a', 'Acción de Tutela', 'Mecanismo judicial de protección inmediata de derechos fundamentales cuando resulten vulnerados o amenazados por la acción u omisión de cualquier autoridad pública o particular. Procede cuando no existe otro medio de defensa judicial, salvo para evitar un perjuicio irremediable.', 'Constitucional', 'Tutela, Amparo constitucional, Protección de derechos fundamentales', null, '2026-12-07 22:11:05');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('66dcfc33-7e74-41da-bd8b-f322fd7af096', 'Buena Fe', 'Principio jurídico que implica actuar con honestidad, lealtad y rectitud en las relaciones jurídicas. En derecho civil se presume la buena fe (art. 83 Constitución). La buena fe exenta de responsabilidad en ciertos casos y es requisito para la usucapión extraordinaria.', 'Civil', 'Fe pública, Honestidad contractual, Lealtad procesal', null, '2026-12-07 22:11:07');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('71a68ff9-6458-42f5-b750-ce4612f34058', 'Servidumbre', 'Gravamen impuesto sobre un inmueble (predio sirviente) en beneficio de otro inmueble perteneciente a distinto dueño (predio dominante). Puede ser de tránsito, aguas, vistas, luz, etc. Se constituye por título, por destino del padre de familia o por prescripción.', 'Civil', 'Gravamen predial, Servidumbre predial, Derecho real de goce', null, '2026-12-07 22:11:08');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('87361a45-6413-4e18-81c1-3535d59cf812', 'Acoso Laboral', 'Conducta persistente y demostrable ejercida sobre un trabajador por parte de un empleador, jefe, compañero o subalterno, encaminada a infundir miedo, intimidación, terror y angustia, a causar perjuicio laboral, generar desmotivación o inducir la renuncia. Ley 1010 de 2006.', 'Laboral', 'Mobbing, Hostigamiento laboral, Violencia en el trabajo', null, '2026-12-07 22:11:09');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('8dd1ca77-1806-471b-bc74-394901139ba6', 'Culpabilidad', 'Tercer elemento del delito que consiste en la reprochabilidad de la conducta al autor. Requiere imputabilidad (capacidad de entender y querer), conocimiento de la antijuridicidad y exigibilidad de otra conducta. Sin culpabilidad no hay pena, según el principio ''nullum crimen sine culpa''.', 'Penal', 'Reprochabilidad, Imputación subjetiva, Responsabilidad penal', null, '2026-12-07 22:11:06');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('9242830c-c104-45dd-93a0-4b360e8d6c7b', 'Tipicidad', 'Elemento del delito que consiste en la adecuación de la conducta humana a la descripción abstracta contenida en la norma penal. Es el primer filtro de la teoría del delito: una conducta solo es punible si está descrita expresamente en la ley como delito o falta.', 'Penal', 'Tipo penal, Adecuación típica, Encuadramiento legal', null, '2026-12-07 22:11:06');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('96ca313d-e836-4f6d-8b4c-83ac327648fc', 'Fuerza Mayor', 'Evento imprevisible, irresistible y externo que impide el cumplimiento de una obligación. Exime de responsabilidad contractual y extracontractual. Ejemplos: terremotos, inundaciones, guerras. Se distingue del caso fortuito en que la fuerza mayor proviene de la naturaleza.', 'Civil', 'Caso fortuito, Evento irresistible, Hecho de Dios', null, '2026-12-07 22:11:07');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('9ed9cc47-7ce4-414c-b86a-fb8b3ffff2a0', 'Sociedad Anónima', 'Tipo de sociedad comercial donde el capital está representado en acciones y los socios responden hasta el monto de sus aportes. Requiere mínimo 5 accionistas. Es la forma más utilizada para grandes empresas. Se rige por el Código de Comercio y la Superintendencia de Sociedades.', 'Comercial', 'S.A., Sociedad por acciones, Corporación', null, '2026-12-07 22:11:10');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('a1f1ca87-57da-458d-b591-21110d744e17', 'Contratación Estatal', 'Conjunto de actividades mediante las cuales las entidades públicas celebran contratos con particulares para el cumplimiento de sus fines. Se rige por principios de transparencia, economía, responsabilidad y equidad. Modalidades: licitación pública, selección abreviada, concurso de méritos, contratación directa.', 'Administrativo', 'Contratación pública, Contratos estatales, Contratación gubernamental', null, '2026-12-07 22:11:09');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('b2f588df-b6b4-4394-986f-4140165ec629', 'Cadena de Custodia', 'Procedimiento controlado y documentado para manejar evidencias físicas desde su hallazgo hasta su presentación en juicio. Garantiza la autenticidad, integridad y trazabilidad de los elementos materiales probatorios. Su ruptura puede generar la exclusión de la prueba.', 'Penal', 'Custodia de evidencia, Trazabilidad probatoria, Manejo de EMP', null, '2026-12-07 22:11:07');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('b6c66196-7087-4b04-a445-557819036eb6', 'Presunción de Inocencia', 'Derecho fundamental que establece que toda persona se considera inocente hasta que se demuestre su culpabilidad en un proceso judicial con todas las garantías del debido proceso. La carga de la prueba recae sobre la acusación y la duda favorece al acusado (in dubio pro reo).', 'Penal', 'Inocencia hasta prueba en contrario, In dubio pro reo, Estado de inocencia', null, '2026-12-07 22:11:07');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('c5c87f47-924e-428a-bc1f-2bb0f82439a1', 'Insolvencia', 'Estado de imposibilidad de pago de las obligaciones a su vencimiento. Puede ser de persona natural no comerciante (Ley 1564 de 2012) o de empresa (Ley 1116 de 2006). Permite procesos de reorganización, liquidación o negociación con acreedores para preservar la unidad productiva.', 'Comercial', 'Quiebra, Cesación de pagos, Insolvencia económica', null, '2026-12-07 22:11:10');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('e52f8422-4b9a-4dff-be69-885a992d9f38', 'Responsabilidad Fiscal', 'Responsabilidad que surge cuando una persona causa daño al patrimonio público por conducta dolosa o gravemente culposa. La ejerce la Contraloría General de la República mediante proceso de responsabilidad fiscal. Busca la recuperación del daño causado al erario.', 'Administrativo', 'Responsabilidad patrimonial del Estado, Daño al erario, Responsabilidad ante la Contraloría', null, '2026-12-07 22:11:10');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('f4f79646-df84-44b9-b6c5-129d1994cc5d', 'Derechos Fundamentales', 'Derechos inherentes a la persona humana, reconocidos y protegidos por la Constitución, que gozan de máxima garantía jurídica. Son de aplicación inmediata, irrenunciables, inalienables e imprescriptibles. Incluyen derecho a la vida, dignidad, igualdad, libertad, entre otros.', 'Constitucional', 'Derechos humanos constitucionales, Derechos de primera generación, Derechos esenciales', null, '2026-12-07 22:11:05');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('fdaeac81-d993-49ef-923c-ed36a782991e', 'Prestaciones Sociales', 'Derechos económicos que el empleador debe reconocer al trabajador como contraprestación diferida del servicio. Incluyen: cesantías, intereses de cesantías, prima de servicios, vacaciones, auxilio de transporte y dotación. Son irrenunciables e inembargables.', 'Laboral', 'Beneficios laborales, Derechos económicos del trabajador, Prestaciones legales', null, '2026-12-07 22:11:08');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-1', 'Demanda', 'Escrito inicial mediante el cual se promueve un proceso judicial, exponiendo los hechos, fundamentos de derecho y pretensiones del demandante.', 'procedimental', 'libelo, escrito inicial, querella', 'El abogado presentó la demanda ante el Juzgado Civil del Circuito.', '2026-12-06 21:12:01');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-10', 'Término Procesal', 'Plazo legal o judicial dentro del cual debe realizarse un acto procesal. Su vencimiento produce la preclusión.', 'procedimental', 'plazo, término, dilación', 'El término para contestar la demanda es de veinte días hábiles.', '2026-12-06 21:12:03');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-11', 'Excepciones', 'Defensas que el demandado opone a las pretensiones del demandante, que pueden ser de fondo o de forma.', 'procedimental', 'defensas, excepciones previas, excepciones de mérito', 'El demandado propuso excepción de prescripción extintiva.', '2026-12-06 21:12:04');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-12', 'Prueba Pericial', 'Medio de prueba que consiste en el dictamen de un experto sobre hechos que requieren conocimientos especializados.', 'procedimental', 'peritaje, dictamen pericial', 'Se decretó prueba pericial médica para determinar la incapacidad.', '2026-12-06 21:12:04');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-13', 'Audiencia Preliminar', 'Acto procesal donde se sanea el proceso, se fijan los puntos en discordia y se concilia entre las partes.', 'procedimental', 'audiencia de conciliación, audiencia inicial', 'En la audiencia preliminar las partes no llegaron a un acuerdo conciliatorio.', '2026-12-06 21:12:04');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-14', 'Preclusión', 'Pérdida de la oportunidad de realizar un acto procesal por haber vencido el término legal o judicial.', 'procedimental', 'extinción, caducidad procesal', 'Operó la preclusión de la etapa probatoria al vencerse el término.', '2026-12-06 21:12:04');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-15', 'Litispendencia', 'Situación que se presenta cuando existe un proceso en curso sobre el mismo objeto entre las mismas partes.', 'procedimental', 'pendencia de litigio', 'Se alegó litispendencia porque ya existe un proceso sobre el mismo asunto.', '2026-12-06 21:12:05');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-16', 'Fuerza Ejecutoria', 'Estado de una providencia judicial contra la cual no proceden recursos ordinarios, haciéndola definitiva e irrevocable.', 'procedimental', 'ejecutoria, firmeza', 'La sentencia quedó en firme al no interponerse recursos.', '2026-12-06 21:12:05');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-17', 'Recurso de Casación', 'Recurso extraordinario que busca la unificación de la jurisprudencia y la corrección de errores de derecho.', 'procedimental', 'casación, recurso extraordinario', 'Se interpuso recurso de casación ante la Corte Suprema de Justicia.', '2026-12-06 21:12:05');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-18', 'Tutela', 'Mecanismo judicial preferente y sumario para la protección inmediata de derechos fundamentales vulnerados o amenazados.', 'procedimental', 'acción de tutela, amparo constitucional', 'Se interpuso acción de tutela contra la EPS por negación del servicio de salud.', '2026-12-06 21:12:05');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-2', 'Contestación de la Demanda', 'Acto procesal mediante el cual el demandado responde a la demanda, aceptando o negando los hechos y proponiendo excepciones.', 'procedimental', 'contestación, respuesta, alegatos de contestación', 'El demandado contestó la demanda dentro del término legal de veinte días.', '2026-12-06 21:12:01');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-3', 'Sentencia', 'Decisión judicial que pone fin a un proceso o a una instancia, resolviendo las pretensiones de las partes.', 'procedimental', 'fallo, decisión judicial, providencia', 'La sentencia condenó al demandado al pago de la indemnización.', '2026-12-06 21:12:02');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-4', 'Apelación', 'Recurso ordinario mediante el cual se solicita al superior jerárquico que revise la decisión del juez de primera instancia.', 'procedimental', 'recurso de apelación, alzada', 'Se interpuso recurso de apelación contra la sentencia de primera instancia.', '2026-12-06 21:12:02');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-5', 'Cosa Juzgada', 'Efecto jurídico de una sentencia definitiva que impide volver a juzgar el mismo asunto entre las mismas partes.', 'procedimental', 'res judicata, autoridad de cosa juzgada', 'La sentencia tiene calidad de cosa juzgada y no puede ser modificada.', '2026-12-06 21:12:02');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-6', 'Medida Cautelar', 'Decisión judicial provisional que busca asegurar el cumplimiento de la obligación o proteger derechos durante el proceso.', 'procedimental', 'medida provisional, medida preventiva', 'Se decretó medida cautelar de embargo sobre los bienes del demandado.', '2026-12-06 21:12:02');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-7', 'Conciliación', 'Mecanismo alternativo de solución de conflictos donde las partes, con ayuda de un conciliador, llegan a un acuerdo.', 'procedimental', 'conciliación extrajudicial, arreglo directo', 'Las partes acudieron a conciliación y llegaron a un acuerdo transaccional.', '2026-12-06 21:12:03');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-8', 'Recurso de Reposición', 'Recurso que se interpone ante el mismo funcionario que profirió la decisión, para que la modifique o revoque.', 'procedimental', 'reposición, recurso de reconsideración', 'Se interpuso recurso de reposición contra el auto que negó las pruebas.', '2026-12-06 21:12:03');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('g-proc-9', 'Notificación', 'Acto procesal mediante el cual se pone en conocimiento de las partes las decisiones judiciales.', 'procedimental', 'notificación personal, notificación por estado', 'La sentencia debe notificarse personalmente a las partes.', '2026-12-06 21:12:03');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-acto-administrativo', 'Acto Administrativo', 'Declaración unilateral de voluntad de una autoridad pública que produce efectos jurídicos individuales.', 'Administrativo', 'Resolución, providencia, decisión administrativa', 'El alcalde expidió un acto administrativo nombrando al nuevo secretario.', '2026-12-06 20:51:34');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-adopcion', 'Adopción', 'Institución jurídica que crea una relación de filiación entre adoptante y adoptado, con los mismos efectos que la filiación biológica.', 'Familia', 'Adopción plena, filiación adoptiva', 'La pareja completó el proceso de adopción tras 2 años de evaluación.', '2026-12-06 20:51:34');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-afp', 'AFP', 'Administradora de Fondos de Pensiones. Entidad que administra los aportes de los trabajadores para el pago de pensiones.', 'Laboral', 'Fondo de pensiones, administradora de pensiones', 'El trabajador cotizó a la AFP durante 25 años para obtener su pensión.', '2026-12-06 20:51:32');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-alimentos', 'Cuota Alimentaria', 'Prestación económica obligatoria para cubrir las necesidades de alimentación, educación, salud y vivienda de un menor o persona incapaz.', 'Familia', 'Alimentos, pensión alimenticia, manutención', 'El juez fijó la cuota alimentaria en el 30% del salario del padre.', '2026-12-06 20:51:33');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-antijuridicidad', 'Antijuridicidad', 'Contrariedad de una conducta con el ordenamiento jurídico. Elemento del delito que indica que la acción no está justificada.', 'Penal', 'Ilicitud, contrariedad al derecho', 'La legítima defensa excluye la antijuridicidad de la conducta.', '2026-12-06 20:51:30');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-apelacion', 'Apelación', 'Recurso mediante el cual se solicita a un juez superior que revise la decisión de un juez inferior.', 'Procesal', 'Recurso de apelación, segunda instancia', 'El abogado interpuso apelación contra la sentencia de primera instancia.', '2026-12-06 20:51:37');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-bien', 'Bien', 'Toda cosa corporal o incorporal que puede ser objeto de derechos y obligaciones.', 'Civil', 'Cosa, patrimonio, activo', 'El inmueble es un bien inmueble que requiere escritura pública para su transferencia.', '2026-12-06 20:51:29');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-cesantias', 'Cesantías', 'Prestación social que consiste en un mes de salario por cada año de servicio, para proteger al trabajador en caso de desempleo.', 'Laboral', 'Auxilio de cesantías, indemnización por desempleo', 'Al terminar el contrato, el empleador debe pagar las cesantías proporcionales.', '2026-12-06 20:51:31');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-conciliacion', 'Conciliación', 'Mecanismo alternativo de solución de conflictos donde las partes, con ayuda de un conciliador, buscan un acuerdo.', 'Procesal', 'Conciliación extrajudicial, arreglo directo', 'Las partes llegaron a conciliación antes del juicio, evitando costos procesales.', '2026-12-06 20:51:38');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-contestacion', 'Contestación', 'Acto procesal mediante el cual el demandado responde a la demanda, aceptando o negando los hechos.', 'Procesal', 'Respuesta a la demanda, contestación de la demanda', 'El demandado contestó la demanda negando todos los hechos imputados.', '2026-12-06 20:51:37');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-contrato', 'Contrato', 'Acuerdo de voluntades entre dos o más personas para crear, modificar o extinguir obligaciones jurídicas.', 'Civil', 'Convención, acuerdo, pacto', 'Las partes celebraron un contrato de compraventa de inmueble.', '2026-12-06 20:51:28');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-contrato-estatal', 'Contrato Estatal', 'Acuerdo celebrado entre una entidad pública y un particular para la prestación de un servicio o ejecución de una obra.', 'Administrativo', 'Contrato público, contratación estatal', 'La alcaldía celebró contrato estatal para la construcción de la vía.', '2026-12-06 20:51:35');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-contrato-trabajo', 'Contrato de Trabajo', 'Acuerdo por el cual una persona se obliga a prestar servicio personal a otra bajo dependencia y subordinación, a cambio de remuneración.', 'Laboral', 'Relación laboral, vínculo laboral', 'El trabajador firmó contrato de trabajo a término indefinido con la empresa.', '2026-12-06 20:51:31');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-cosa-juzgada', 'Cosa Juzgada', 'Efecto de una sentencia judicial firme que impide volver a discutir el mismo asunto entre las mismas partes.', 'Procesal', 'Cosa juzgada material, autoridad de cosa juzgada', 'La sentencia tiene cosa juzgada y no puede ser modificada.', '2026-12-06 20:51:38');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-culpa', 'Culpa', 'Conducta reprochable por negligencia, imprudencia o impericia, sin intención de cometer el delito.', 'Penal', 'Negligencia, imprudencia, impericia', 'El médico fue condenado por culpa profesional al no seguir el protocolo.', '2026-12-06 20:51:30');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-custodia', 'Custodia', 'Cuidado personal y tenencia de un menor de edad, asignado judicialmente a uno o ambos padres.', 'Familia', 'Cuidado personal, tenencia', 'La madre obtuvo la custodia exclusiva del menor de 5 años.', '2026-12-06 20:51:32');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-debido-proceso', 'Debido Proceso', 'Principio constitucional que garantiza que nadie pueda ser juzgado sino conforme a leyes preexistentes, ante juez competente y con todas las formalidades.', 'Constitucional', 'Debido proceso, proceso justo', 'La sentencia fue anulada por violación al debido proceso al no notificar al demandado.', '2026-12-06 20:51:27');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-demanda', 'Demanda', 'Acto procesal por el cual una persona inicia un proceso judicial solicitando al juez una decisión favorable.', 'Procesal', 'Escrito de demanda, petición judicial', 'El abogado radicó la demanda ante el juzgado civil del circuito.', '2026-12-06 20:51:37');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-derecho-peticion', 'Derecho de Petición', 'Derecho fundamental de toda persona a presentar peticiones respetuosas a las autoridades y obtener pronta resolución.', 'Constitucional', 'Petición, derecho de petición', 'El ciudadano radicó derecho de petición ante la alcaldía solicitando información.', '2026-12-06 20:51:27');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-divorcio', 'Divorcio', 'Disolución del vínculo matrimonial por decisión judicial, que permite a los cónyuges contraer nuevo matrimonio.', 'Familia', 'Disolución matrimonial, separación legal', 'El divorcio fue decretado por mutuo consentimiento ante notaría.', '2026-12-06 20:51:33');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-dolo', 'Dolo', 'Voluntad deliberada de cometer un delito a sabiendas de sus elementos objetivos y subjetivos.', 'Penal', 'Intención criminal, voluntad dolosa', 'El acusado actuó con dolo al planificar el fraude con anticipación.', '2026-12-06 20:51:30');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-eps', 'EPS', 'Entidad Promotora de Salud. Organización responsable de la afiliación y prestación del servicio de salud a los afiliados.', 'Laboral', 'Entidad de salud, aseguradora de salud', 'El paciente fue remitido por su EPS al especialista.', '2026-12-06 20:51:32');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-estado-derecho', 'Estado Social de Derecho', 'Modelo de Estado que combina el respeto a la legalidad con la búsqueda de justicia social y la protección de derechos fundamentales.', 'Constitucional', 'Estado social, Estado de derecho', 'Colombia se define como un Estado social de derecho en el artículo 1 de la Constitución.', '2026-12-06 20:51:28');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-habeas-corpus', 'Habeas Corpus', 'Derecho fundamental que protege la libertad personal. Permite a quien esté privado de su libertad invocar ante cualquier juez la protección de su libertad.', 'Constitucional', 'Habeas corpus, protección de libertad personal', 'El abogado presentó habeas corpus ante la detención irregular de su cliente.', '2026-12-06 20:51:27');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-imputabilidad', 'Imputabilidad', 'Capacidad de una persona para comprender la ilicitud de su conducta y determinarse de acuerdo con esa comprensión.', 'Penal', 'Responsabilidad penal, capacidad de culpabilidad', 'El perito psiquiátrico determinó la inimputabilidad del acusado por trastorno mental.', '2026-12-06 20:51:30');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-letras-cambio', 'Letra de Cambio', 'Título valor que contiene la orden incondicional de pagar una suma de dinero en un lugar y tiempo determinados.', 'Comercial', 'Letra, giro, libranza', 'El proveedor giró una letra de cambio a 90 días para el pago de la mercancía.', '2026-12-06 20:51:36');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-licencia', 'Licencia', 'Autorización administrativa para ejercer una actividad o realizar una obra, sujeta a condiciones específicas.', 'Administrativo', 'Permiso, autorización, habilitación', 'El constructor obtuvo la licencia de construcción antes de iniciar la obra.', '2026-12-06 20:51:35');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-liquidacion', 'Liquidación', 'Cálculo y pago de todas las prestaciones sociales adeudadas al trabajador al terminar la relación laboral.', 'Laboral', 'Liquidación de prestaciones, finiquito', 'La liquidación incluyó cesantías, intereses, prima y vacaciones proporcionales.', '2026-12-06 20:51:32');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-marca', 'Marca', 'Signo distintivo que identifica productos o servicios de una empresa frente a los de la competencia.', 'Comercial', 'Marca registrada, signo distintivo', 'La empresa registró su marca ante la Superintendencia de Industria y Comercio.', '2026-12-06 20:51:36');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-medida-cautelar', 'Medida Cautelar', 'Decisión judicial provisional que busca asegurar el resultado del proceso, como embargos o secuestros.', 'Procesal', 'Medida provisional, medida precautelar', 'El juez decretó medida cautelar de embargo sobre los bienes del demandado.', '2026-12-06 20:51:38');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-nulidad', 'Nulidad', 'Sanción jurídica que priva de efectos a un acto por vicios en su formación o contenido.', 'Administrativo', 'Nulidad absoluta, nulidad relativa, invalidez', 'El juez declaró la nulidad del acto por violación al debido proceso.', '2026-12-06 20:51:34');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-patente', 'Patente', 'Derecho exclusivo otorgado por el Estado para explotar una invención durante un período determinado.', 'Comercial', 'Patente de invención, derecho de explotación', 'El inventor obtuvo la patente por 20 años para su nuevo medicamento.', '2026-12-06 20:51:36');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-patria-potestad', 'Patria Potestad', 'Conjunto de derechos y deberes que la ley reconoce a los padres sobre sus hijos menores para su protección y formación.', 'Familia', 'Autoridad parental, poder parental', 'Ambos padres ejercen la patria potestad conjunta sobre sus hijos.', '2026-12-06 20:51:33');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-prescripcion', 'Prescripción', 'Modo de adquirir derechos o liberarse de obligaciones por el transcurso del tiempo y bajo las condiciones legales.', 'Civil', 'Prescripción adquisitiva, prescripción extintiva', 'La acción de cobro prescribió en 5 años por no haberse ejercido.', '2026-12-06 20:51:29');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-prevaricato', 'Prevaricato', 'Delito cometido por un servidor público que profiere resolución contraria a la ley o la aplica indebidamente.', 'Penal', 'Prevaricato por acción, prevaricato por omisión', 'El juez fue investigado por prevaricato al dictar una sentencia manifiestamente contraria a la ley.', '2026-12-06 20:51:31');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-primas', 'Prima de Servicios', 'Prestación social equivalente a 30 días de salario por año, pagadera en dos cuotas (junio y diciembre).', 'Laboral', 'Prima, prima semestral', 'La empresa pagó la prima de servicios en la primera quincena de junio.', '2026-12-06 20:51:31');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-prueba', 'Prueba', 'Medio legalmente autorizado para establecer la existencia de los hechos alegados en un proceso.', 'Procesal', 'Elemento probatorio, medio de prueba', 'Se practicó prueba testimonial para demostrar la existencia del contrato.', '2026-12-06 20:51:37');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-quiebra', 'Quiebra', 'Estado de insolvencia de un comerciante que no puede cumplir sus obligaciones, dando lugar a un proceso de liquidación.', 'Comercial', 'Insolvencia, bancarrota, liquidación', 'La empresa fue declarada en quiebra por no poder pagar a sus acreedores.', '2026-12-06 20:51:35');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-recurso', 'Recurso', 'Medio de impugnación que permite solicitar la revisión de una decisión ante la misma autoridad o superior.', 'Administrativo', 'Impugnación, apelación, reposición', 'El ciudadano interpuso recurso de reposición contra la resolución.', '2026-12-06 20:51:34');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-responsabilidad-civil', 'Responsabilidad Civil', 'Obligación de reparar el daño causado a otro por acción u omisión, ya sea por dolo o culpa.', 'Civil', 'Responsabilidad extracontractual, responsabilidad aquiliana', 'El conductor fue condenado a responsabilidad civil por los daños causados en el accidente.', '2026-12-06 20:51:28');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-sentencia', 'Sentencia', 'Decisión judicial que pone fin a un proceso, resolviendo el fondo del asunto debatido.', 'Procesal', 'Fallo, decisión judicial, providencia', 'El juez profirió sentencia condenando al demandado al pago de la deuda.', '2026-12-06 20:51:37');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-separacion-poderes', 'Separación de Poderes', 'Principio que divide el poder público en tres ramas (legislativa, ejecutiva y judicial) para evitar la concentración del poder.', 'Constitucional', 'División de poderes, ramas del poder público', 'La separación de poderes garantiza el equilibrio institucional.', '2026-12-06 20:51:28');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-silencio-administrativo', 'Silencio Administrativo', 'Efecto jurídico que opera cuando la administración no responde una petición dentro del término legal.', 'Administrativo', 'Silencio positivo, silencio negativo', 'Operó el silencio administrativo negativo al no responder en 15 días.', '2026-12-06 20:51:34');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-sociedad-comercial', 'Sociedad Comercial', 'Persona jurídica constituida por dos o más personas para realizar actividades comerciales con ánimo de lucro.', 'Comercial', 'Sociedad mercantil, empresa, compañía', 'Los socios constituyeron una sociedad comercial de responsabilidad limitada.', '2026-12-06 20:51:35');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-sucesion', 'Sucesión', 'Transmisión del patrimonio de una persona fallecida a sus herederos, ya sea por testamento o por la ley.', 'Civil', 'Herencia, sucesión hereditaria', 'Los hijos iniciaron la sucesión intestada de su padre fallecido.', '2026-12-06 20:51:29');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-tipo-penal', 'Tipo Penal', 'Descripción legal de una conducta prohibida bajo sanción. Contiene los elementos objetivos y subjetivos del delito.', 'Penal', 'Tipo legal, descripción típica', 'El hurto tiene como tipo penal la sustracción de cosa mueble ajena con ánimo de lucro.', '2026-12-06 20:51:30');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-titulo-valor', 'Título Valor', 'Documento necesario para ejercer el derecho literal y autónomo expresado en él.', 'Comercial', 'Título de crédito, documento negociable', 'La letra de cambio es un título valor que permite cobrar la deuda documentada.', '2026-12-06 20:51:36');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-tutela', 'Tutela', 'Mecanismo judicial preferente y sumario para la protección inmediata de derechos fundamentales cuando no existe otro medio de defensa judicial.', 'Constitucional', 'Acción de tutela, mecanismo de protección', 'El ciudadano interpuso tutela contra la EPS por negación de medicamento.', '2026-12-06 20:51:27');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-union-marital', 'Unión Marital de Hecho', 'Comunidad de vida permanente entre dos personas sin vínculo matrimonial, que genera efectos jurídicos similares al matrimonio.', 'Familia', 'Compañeros permanentes, unión libre', 'Tras 3 años de convivencia, la pareja reconoció la unión marital de hecho.', '2026-12-06 20:51:33');
insert into "glosario" ("id", "termino", "definicion", "area", "sinonimos", "ejemplo", "created_at") values ('glo-usucapion', 'Usucapión', 'Modo de adquirir la propiedad de un bien por su posesión continuada durante el tiempo señalado por la ley.', 'Civil', 'Prescripción adquisitiva, dominio por posesión', 'El poseedor adquirió el inmueble por usucapión tras 10 años de posesión pacífica.', '2026-12-06 20:51:29');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('056760da-8939-4fb2-91f4-6b12634b81f8', 'Recurso de casación', 'Término para interponer recurso extraordinario de casación ante la Corte Suprema de Justicia o el Consejo de Estado.', '30', 'hábiles', 'extraordinario', 'Art. 336 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Parte vencida en segunda instancia', 'Caducidad del recurso. La sentencia queda en firme.', '1', '2026-12-07T22:30:10.412Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('06307d22-256e-4666-a4b9-5665c86c90d6', 'Término para contestar demanda de custodia y cuidado personal', 'Plazo para que el progenitor demandado responda a la demanda de custodia de menores.', '10', 'habiles', 'familia', 'Art. 97 Ley 1098 de 2006', 'Familia', 'Progenitor demandado', 'El juez decide con base en el interés superior del menor, sin contradicción efectiva.', '1', '2026-12-07T22:34:50.092Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('0a2436ef-7ffe-4004-a91e-db5ebcd9ea1c', 'Término para interponer acción de grupo', 'Plazo para que un grupo de personas afectadas por un mismo hecho demande la reparación de daños.', '120', 'calendario', 'constitucional', 'Art. 12 Ley 1428 de 2010', 'Constitucional', 'Grupo de mínimo 20 personas afectadas', 'Caducidad de la acción. Pérdida del derecho a la indemnización colectiva.', '1', '2026-12-07T22:34:49.227Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('10025570-6881-453d-ba10-d1d430a3e286', 'Fallo de tutela', 'Término perentorio para que el juez de tutela profalle. Es uno de los términos más breves del ordenamiento jurídico colombiano.', '10', 'hábiles', 'tutela', 'Art. 11 Decreto 2591 de 1991', 'Procesal Constitucional', 'Juez de tutela', 'Vencimiento del término sin fallo genera responsabilidad disciplinaria del juez.', '1', '2026-12-07T22:30:09.556Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('110a0f09-8c2b-4ddc-99d8-dd0c450998cf', 'Término para solicitar restitución de tierras despojadas', 'Plazo para que campesinos despojados o desplazados soliciten la restitución de sus tierras.', '0', 'no_aplica', 'restitucion_tierras', 'Art. 2 Ley 1448 de 2011', 'Agrario', 'Víctimas del despojo o desplazamiento forzado', 'La solicitud puede hacerse EN CUALQUIER MOMENTO. No hay caducidad para víctimas del conflicto.', '1', '2026-12-07T22:34:53.073Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('1621a870-32ab-439a-a7fb-09829f394d86', 'Término para contestar demanda de divorcio', 'Plazo para que el cónyuge demandado responda a la demanda de divorcio o cesación de efectos civiles.', '20', 'habiles', 'familia', 'Art. 393 Ley 1564 de 2012 (CGP)', 'Familia', 'Cónyuge demandado', 'Se tienen por admitidos los hechos de la demanda (confesión ficta).', '1', '2026-12-07T22:34:49.450Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('2f01bb52-611f-4244-8f26-42dc6e941023', 'Término para solicitar insolvencia de persona natural', 'Plazo para que un deudor no comerciante solicite el proceso de negociación de deudas.', '0', 'no_aplica', 'insolvencia', 'Art. 531 Ley 1564 de 2012 (CGP)', 'Comercial', 'Deudor con 2 o más acreedores y obligaciones vencidas', 'La solicitud puede hacerse EN CUALQUIER MOMENTO mientras exista mora.', '1', '2026-12-07T22:34:52.658Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('3e9287ce-0d74-4bc2-882c-1ca78b7fdef8', 'Término para oponer excepciones en proceso ejecutivo', 'Plazo para que el ejecutado se defienda contra un título ejecutivo (cheque, pagaré, sentencia).', '10', 'habiles', 'ejecutivo', 'Art. 442 Ley 1564 de 2012 (CGP)', 'Procedimental', 'Ejecutado (deudor)', 'Pérdida del derecho a oponer excepciones. Continúa el remate de bienes.', '1', '2026-12-07T22:34:51.660Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('45f612fd-994c-45ff-89db-21c10c640bcd', 'Término para demandar por despido injusto', 'Plazo para solicitar la indemnización por terminación unilateral sin justa causa del contrato de trabajo.', '36', 'calendario', 'laboral', 'Art. 253 Código Sustantivo del Trabajo', 'Laboral', 'Trabajador despedido', 'Prescripción de la acción. Pérdida del derecho a la indemnización por despido.', '1', '2026-12-07T22:34:50.294Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('49c6595e-245d-47de-a846-130afff5579f', 'Sustentación del recurso de apelación', 'Término para sustentar el recurso de apelación una vez concedido. Debe indicar los agravios concretos.', '10', 'hábiles', 'general', 'Art. 317 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Recurrente', 'Se tiene por no interpuesto el recurso.', '1', '2026-12-07T22:30:08.873Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('4c6c58c9-937e-4f43-a446-32c3cce84259', 'Término para aceptar o repudiar herencia', 'Plazo para que los herederos manifiesten su voluntad de aceptar o rechazar la herencia.', '0', 'no_aplica', 'sucesorio', 'Art. 1003, 1004 Código Civil', 'Civil', 'Herederos y legatarios', 'La aceptación es IRREVOCABLE una vez hecha. No hay término fijo pero se requiere para iniciar la sucesión.', '1', '2026-12-07T22:34:52.091Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('521c40c6-b748-40ea-aae5-8c0c91c2d530', 'Término para interponer recurso de apelación en proceso de familia', 'Plazo para impugnar la sentencia de primera instancia en procesos de familia.', '5', 'habiles', 'familia', 'Art. 328 Ley 1564 de 2012 (CGP)', 'Familia', 'Cualquiera de las partes', 'Pérdida del derecho a impugnar. La sentencia queda ejecutoriada.', '1', '2026-12-07T22:34:49.680Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('52d3f7ed-21a8-4f08-a72d-62743f1741bc', 'Término para interponer acción de reparación directa', 'Plazo para demandar al Estado por daños antijurídicos causados por la acción u omisión de la administración.', '120', 'calendario', 'administrativo', 'Art. 142 Ley 1437 de 2011 (CPACA)', 'Administrativo', 'Persona lesionada por actuación estatal', 'Caducidad de la acción. Pérdida del derecho a la indemnización por daño antijurídico.', '1', '2026-12-07T22:34:48.803Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('55d73507-8959-400c-9c34-a359a0c89640', 'Contestación de la demanda (verbal)', 'Término para contestar la demanda en proceso verbal. Más breve que en el ordinario por la naturaleza sumaria del proceso.', '10', 'hábiles', 'verbal', 'Art. 373 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Demandado', 'Rebelde y continuación del proceso sin su intervención.', '1', '2026-12-07T22:30:07.515Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('6984a2c6-33eb-4389-8c78-781d466c13e7', 'Término para interponer acción popular', 'Plazo para solicitar la protección de derechos e intereses colectivos (ambiente, salud pública, moral administrativa, etc.).', '0', 'no_aplica', 'constitucional', 'Art. 5 Ley 472 de 1998', 'Constitucional', 'Cualquier persona, entidad pública o privada', 'La acción popular es IMPRESCRIPTIBLE. No hay término para interponerla.', '1', '2026-12-07T22:34:49.022Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('6cd9652e-bd7c-46b9-8e58-374d0a405d70', 'Término para solicitar remate en proceso ejecutivo', 'Plazo para pedir que se subasten los bienes embargados cuando el deudor no paga.', '15', 'habiles', 'ejecutivo', 'Art. 455 Ley 1564 de 2012 (CGP)', 'Procedimental', 'Ejecutante (acreedor)', 'Pérdida del derecho a solicitar remate. El proceso puede terminar por desistimiento tácito.', '1', '2026-12-07T22:34:51.873Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('72381b20-d5e1-4017-b726-0fa619d30a19', 'Término para interponer recurso de reposición en proceso penal', 'Plazo para solicitar que el mismo juez revoque o modifique su decisión.', '3', 'habiles', 'penal', 'Art. 463 Ley 906 de 2004', 'Penal', 'Imputado, víctima o Ministerio Público', 'Pérdida del derecho a impugnar la decisión.', '1', '2026-12-07T22:34:51.023Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('74f8582e-7f9f-4764-9175-77ed399557b6', 'Término para interponer recurso de apelación en proceso penal', 'Plazo para impugnar decisiones del juez de conocimiento ante el superior jerárquico.', '5', 'habiles', 'penal', 'Art. 464 Ley 906 de 2004', 'Penal', 'Imputado, víctima, Ministerio Público', 'Pérdida del derecho a impugnar. La decisión queda en firme.', '1', '2026-12-07T22:34:51.231Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('79a93b13-b1f3-49b1-ad3a-2b4266e8f5d8', 'Contestación de la demanda (ordinario)', 'Término para que el demandado conteste la demanda en proceso ordinario. Debe incluir excepciones de fondo y de forma, y ofrecer pruebas.', '20', 'hábiles', 'ordinario', 'Art. 121 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Demandado', 'Vencido el término sin contestar, se declara al demandado rebelde y se siguen las actuaciones sin su intervención.', '1', '2026-12-07T22:30:06.391Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('841e9523-383a-4097-984a-93bbe4892a91', 'Término para solicitar prescripción de la acción penal', 'Plazo máximo para que el Estado persiga penalmente un delito. Varía según la pena máxima del delito.', '0', 'no_aplica', 'penal', 'Art. 83, 84 Código Penal (Ley 599 de 2000)', 'Penal', 'Imputado (puede solicitarla en cualquier etapa)', 'La prescripción es IMPRESCRIPTIBLE como derecho del procesado. Se puede solicitar en cualquier momento.', '1', '2026-12-07T22:34:51.444Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('84cdd904-6b60-4130-9dfc-ce8bedb9ece2', 'Término para interponer recurso de apelación en proceso verbal sumario', 'Plazo para impugnar la sentencia en procesos verbales sumarios (desalojo, terminación de arrendamiento).', '3', 'habiles', 'verbal_sumario', 'Art. 429 Ley 1564 de 2012 (CGP)', 'Procedimental', 'Arrendador o arrendatario', 'Pérdida del derecho a impugnar. La sentencia queda ejecutoriada.', '1', '2026-12-07T22:34:53.511Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('96dbba60-7579-4a38-b67b-648c58d6ceb1', 'Término para demandar accidente de trabajo', 'Plazo para reclamar indemnización por accidente laboral o enfermedad profesional.', '60', 'calendario', 'laboral', 'Art. 253 Código Sustantivo del Trabajo, Ley 1562 de 2012', 'Laboral', 'Trabajador accidentado o sus beneficiarios', 'Prescripción. Pérdida del derecho a la indemnización plena de perjuicios.', '1', '2026-12-07T22:34:50.711Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('9d928a4a-df84-4e79-a051-bd9c6605d9fe', 'Caducidad de la instancia (ordinario)', 'Terminación anormal del proceso por inactividad de las partes durante el tiempo señalado por la ley en proceso ordinario.', '365', 'calendario', 'ordinario', 'Art. 307 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Todas las partes', 'Terminación del proceso. Se puede iniciar nuevo proceso pero con prescripción interrumpida.', '1', '2026-12-07T22:30:10.009Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('a159ff39-c318-46a6-8246-2fbaa169cbf8', 'Traslado para réplica', 'Término que tiene el demandante para replicar después de contestada la demanda, cuando el demandado alega hechos nuevos.', '6', 'hábiles', 'ordinario', 'Art. 125 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Demandante', 'Preclusión del derecho a replicar.', '1', '2026-12-07T22:30:07.735Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('a4e7a6c6-0b8a-44fe-a447-185d4f51295b', 'Recurso de reposición', 'Término para interponer recurso de reposición contra autos que no sean apelables.', '5', 'hábiles', 'general', 'Art. 318 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Parte interesada', 'Caducidad del recurso.', '1', '2026-12-07T22:30:09.096Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('ad1650de-fdc6-45ac-9dfd-77acf25cff08', 'Traslado para dúplica', 'Término que tiene el demandado para duplicar después de la réplica del demandante, cuando éste alega hechos nuevos.', '6', 'hábiles', 'ordinario', 'Art. 125 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Demandado', 'Preclusión del derecho a duplicar.', '1', '2026-12-07T22:30:07.967Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('b6d39532-e3bb-417a-af80-80408939f9ab', 'Recurso de apelación', 'Término para interponer el recurso de apelación contra sentencias de primera instancia y autos que lo admitan.', '10', 'hábiles', 'general', 'Art. 314 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Parte vencida o agraviada', 'Caducidad del recurso. La decisión queda en firme.', '1', '2026-12-07T22:30:08.612Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('bc584e17-7120-4aa7-8511-070bcb06fcb6', 'Término para reclamar prestaciones sociales', 'Plazo para demandar el pago de cesantías, prima, vacaciones e intereses no reconocidos al terminar el contrato.', '36', 'calendario', 'laboral', 'Art. 488 Código Sustantivo del Trabajo', 'Laboral', 'Trabajador o sus herederos', 'Prescripción trienal. Pérdida del derecho a reclamar las prestaciones.', '1', '2026-12-07T22:34:50.513Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('bee6d5d5-3c4e-4288-9705-a1c1dcd90720', 'Término para interponer acción de nulidad y restablecimiento del derecho', 'Plazo para demandar la nulidad de un acto administrativo y obtener el restablecimiento del derecho vulnerado.', '120', 'calendario', 'administrativo', 'Art. 136 Ley 1437 de 2011 (CPACA)', 'Administrativo', 'Particular afectado por acto administrativo', 'Caducidad de la acción. El acto administrativo queda en firme y no puede ser atacado judicialmente.', '1', '2026-12-07T22:34:48.322Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('c2094ff9-81fa-4af1-aab3-d3494d3632bd', 'Término para solicitar nulidad de laudo arbitral', 'Plazo para impugnar la decisión de un tribunal de arbitramento ante la autoridad judicial.', '10', 'habiles', 'arbitramento', 'Art. 110 Ley 1563 de 2012', 'Procedimental', 'Cualquiera de las partes en el arbitramento', 'Pérdida del derecho a impugnar. El laudo queda en firme y es ejecutable.', '1', '2026-12-07T22:34:53.300Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('c3607243-d689-4111-a5fe-64598d12a42f', 'Recurso de queja', 'Término para interponer recurso de queja cuando el juez de primera instancia niega indebidamente el recurso de apelación.', '5', 'hábiles', 'general', 'Art. 319 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Parte interesada', 'Caducidad del recurso.', '1', '2026-12-07T22:30:09.338Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('cd860d1f-4123-4a8b-8ac2-fad8d23823bd', 'Caducidad de la instancia (verbal)', 'Terminación anormal del proceso por inactividad en proceso verbal. Término más breve que en el ordinario.', '180', 'calendario', 'verbal', 'Art. 307 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Todas las partes', 'Terminación del proceso.', '1', '2026-12-07T22:30:10.219Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('decb44e3-01dd-4caa-af8b-b4759e07e34e', 'Término para interponer recurso de reposición en insolvencia empresarial', 'Plazo para impugnar decisiones del juez en procesos de reorganización o liquidación judicial.', '3', 'habiles', 'insolvencia', 'Art. 41 Ley 1116 de 2006', 'Comercial', 'Deudor, acreedores o liquidador', 'Pérdida del derecho a impugnar. La decisión queda en firme.', '1', '2026-12-07T22:34:52.870Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('e48aa05b-57b2-4c04-995d-edd39266b8cd', 'Impugnación de tutela', 'Término para impugnar el fallo de tutela ante el superior jerárquico del juez que conoció en primera instancia.', '3', 'hábiles', 'tutela', 'Art. 11 Decreto 2591 de 1991', 'Procesal Constitucional', 'Parte vencida, Defensor del Pueblo, Procurador', 'El fallo queda en firme y se envía a la Corte Constitucional para revisión.', '1', '2026-12-07T22:30:09.776Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('ef16b74d-d6e7-4130-9f24-165e204cd2aa', 'Término probatorio (verbal)', 'Plazo para practicar pruebas en proceso verbal. Más breve por la naturaleza sumaria del proceso.', '10', 'hábiles', 'verbal', 'Art. 373 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Partes', 'Preclusión de la etapa probatoria.', '1', '2026-12-07T22:30:08.392Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('f5cc2ea5-72f5-40ab-bb20-7ee4114a5f69', 'Término para impugnar testamento', 'Plazo para solicitar la nulidad de un testamento por vicios en su formación.', '10', 'habiles', 'sucesorio', 'Art. 1224, 1225 Código Civil', 'Civil', 'Herederos forzosos o legatarios', 'Prescripción. El testamento queda en firme y se ejecuta según su contenido.', '1', '2026-12-07T22:34:52.450Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('f7696889-7d3a-448c-8125-371c3ef49836', 'Término para demandar pensión alimenticia', 'Plazo para solicitar judicialmente el pago de cuota alimentaria a favor de hijos, cónyuge o padres.', '0', 'no_aplica', 'familia', 'Art. 411, 420 Código de la Infancia y Adolescencia', 'Familia', 'Acreedor alimentario o su representante legal', 'La acción de alimentos es IMPRESCRIPTIBLE. Puede demandarse en cualquier momento.', '1', '2026-12-07T22:34:49.888Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('f91f72fd-2937-485e-9bab-66f23c012a86', 'Término probatorio (ordinario)', 'Plazo para practicar las pruebas decretadas en el proceso ordinario. Incluye tiempo para solicitar y evacuar pruebas.', '30', 'hábiles', 'ordinario', 'Art. 183 Ley 1564 de 2012 (CGP)', 'Procesal Civil', 'Partes', 'Preclusión de la etapa probatoria.', '1', '2026-12-07T22:30:08.181Z');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-001', 'Término para fallar tutela', 'El juez constitucional debe fallar la acción de tutela dentro de este término', '10', 'habiles', 'tutela', 'Decreto 2591 de 1991, art. 11', 'constitucional', 'juez', 'Vencido el término, se configura falta disciplinaria del juez', '1', '2026-12-07 01:35:48');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-002', 'Término para impugnar tutela', 'Término para impugnar el fallo de tutela ante el superior', '3', 'habiles', 'tutela', 'Decreto 2591 de 1991, art. 11', 'constitucional', 'partes', 'Vencido el término, el fallo queda en firme', '1', '2026-12-07 01:35:48');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-003', 'Término para resolver derecho de petición', 'Término general para que la entidad responda un derecho de petición', '15', 'habiles', 'derecho_peticion', 'Ley 1755 de 2015, art. 14', 'constitucional', 'entidad', 'Vencido el término, opera silencio administrativo negativo y se puede interponer tutela', '1', '2026-12-07 01:35:48');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-004', 'Término para resolver petición de documentos', 'Término especial cuando se solicitan copias o documentos', '10', 'habiles', 'derecho_peticion', 'Ley 1755 de 2015, art. 14', 'constitucional', 'entidad', 'Vencido el término, se puede interponer tutela por violación al derecho de petición', '1', '2026-12-07 01:35:48');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-005', 'Caducidad de la acción de nulidad', 'Término para interponer acción de nulidad y restablecimiento del derecho', '120', 'habiles', 'demanda_administrativa', 'CPACA (Ley 1437/2011), art. 164', 'administrativo', 'demandante', 'Vencido el término, se pierde el derecho a demandar la nulidad del acto', '1', '2026-12-07 01:35:48');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-006', 'Término para interponer recurso de reposición', 'Término para interponer recurso de reposición contra actos administrativos', '10', 'habiles', 'recurso_administrativo', 'CPACA (Ley 1437/2011), art. 77', 'administrativo', 'partes', 'Vencido el término, el acto queda en firme', '1', '2026-12-07 01:35:49');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-007', 'Término para interponer recurso de apelación', 'Término para apelar actos administrativos', '10', 'habiles', 'recurso_administrativo', 'CPACA (Ley 1437/2011), art. 77', 'administrativo', 'partes', 'Vencido el término, el acto queda en firme', '1', '2026-12-07 01:35:49');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-008', 'Prescripción de acciones laborales ordinarias', 'Término de prescripción extintiva de las acciones ordinarias laborales', '1095', 'calendario', 'demanda_laboral', 'CST, art. 488', 'laboral', 'trabajador', 'Vencido el término, se extingue la acción para reclamar prestaciones sociales', '1', '2026-12-07 01:35:49');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-009', 'Término para contestar demanda laboral ordinaria', 'Término para que el demandado conteste la demanda en proceso ordinario laboral', '20', 'habiles', 'demanda_laboral', 'CPTSS, art. 72', 'laboral', 'demandado', 'Vencido el término sin contestar, se configuran los hechos como ciertos (allanamiento tácito)', '1', '2026-12-07 01:35:49');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-010', 'Término para interponer recurso de apelación laboral', 'Término para apelar sentencia en proceso laboral', '5', 'habiles', 'demanda_laboral', 'CPTSS, art. 73', 'laboral', 'partes', 'Vencido el término, la sentencia queda en firme', '1', '2026-12-07 01:35:49');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-011', 'Prescripción acción de nulidad del despido', 'Término para demandar la nulidad del despido sin justa causa', '180', 'calendario', 'demanda_laboral', 'CST, art. 488', 'laboral', 'trabajador', 'Vencido el término, se pierde el derecho a reclamar la nulidad del despido', '1', '2026-12-07 01:35:49');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-012', 'Prescripción ordinaria de dominio (bienes inmuebles)', 'Término para adquirir propiedad por prescripción ordinaria', '1825', 'calendario', 'demanda_civil', 'Código Civil, art. 2518', 'civil', 'poseedor', 'Cumplido el término, se puede declarar la pertenencia del inmueble', '1', '2026-12-07 01:35:49');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-013', 'Prescripción extraordinaria de dominio (bienes inmuebles)', 'Término para adquirir propiedad por prescripción extraordinaria', '3650', 'calendario', 'demanda_civil', 'Código Civil, art. 2529', 'civil', 'poseedor', 'Cumplido el término, se puede declarar la pertenencia sin justo título ni buena fe', '1', '2026-12-07 01:35:50');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-014', 'Término para contestar demanda ordinaria civil', 'Término para contestar demanda en proceso ordinario civil', '20', 'habiles', 'demanda_civil', 'CGP, art. 421', 'civil', 'demandado', 'Vencido el término, se configuran los hechos como ciertos', '1', '2026-12-07 01:35:50');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-015', 'Término para contestar demanda ejecutiva (excepciones)', 'Término para proponer excepciones en proceso ejecutivo', '10', 'habiles', 'demanda_civil', 'CGP, art. 442', 'civil', 'demandado', 'Vencido el término, se precluye la oportunidad de proponer excepciones', '1', '2026-12-07 01:35:50');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-016', 'Término para interponer recurso de apelación civil', 'Término general para apelar en proceso civil', '5', 'habiles', 'demanda_civil', 'CGP, art. 319', 'civil', 'partes', 'Vencido el término, la providencia queda en firme', '1', '2026-12-07 01:35:50');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-017', 'Término para interponer recurso de reposición civil', 'Término para interponer recurso de reposición en proceso civil', '3', 'habiles', 'demanda_civil', 'CGP, art. 309', 'civil', 'partes', 'Vencido el término, la providencia queda en firme', '1', '2026-12-07 01:35:50');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-018', 'Término para contestar demanda de familia', 'Término para contestar demanda en proceso de familia', '20', 'habiles', 'demanda_familia', 'CGP, art. 421 (aplicable supletoriamente)', 'familia', 'demandado', 'Vencido el término, se configuran los hechos como ciertos', '1', '2026-12-07 01:35:50');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-019', 'Término para impugnar sentencia de divorcio', 'Término para impugnar sentencia de divorcio', '5', 'habiles', 'demanda_familia', 'CGP, art. 319', 'familia', 'partes', 'Vencido el término, la sentencia queda en firme', '1', '2026-12-07 01:35:51');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-020', 'Término de prescripción de la acción penal', 'Término máximo para que el Estado ejerza la acción penal (varía según pena máxima)', '1825', 'calendario', 'proceso_penal', 'Código Penal, art. 83', 'penal', 'fiscalía', 'Vencido el término, se extingue la acción penal', '1', '2026-12-07 01:35:51');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-021', 'Término para interponer recurso de apelación penal', 'Término para apelar sentencia en proceso penal', '5', 'habiles', 'proceso_penal', 'Ley 906 de 2004, art. 176', 'penal', 'partes', 'Vencido el término, la sentencia queda en firme', '1', '2026-12-07 01:35:51');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-022', 'Término para interponer recurso de casación penal', 'Término para interponer recurso de casación en proceso penal', '30', 'habiles', 'proceso_penal', 'Ley 906 de 2004, art. 181', 'penal', 'partes', 'Vencido el término, la sentencia queda en firme', '1', '2026-12-07 01:35:51');
insert into "terminos_procesales" ("id", "nombre", "descripcion", "dias", "tipo_dias", "tipo_proceso", "norma_base", "area", "aplicable_a", "consecuencia", "activo", "created_at") values ('term-023', 'Prescripción de acciones cambiarias (pagaré, letra)', 'Término de prescripción de acciones derivadas de títulos valores', '1095', 'calendario', 'demanda_comercial', 'Código de Comercio, art. 796', 'comercial', 'tenedor', 'Vencido el término, se extingue la acción ejecutiva contra el deudor', '1', '2026-12-07 01:35:51');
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
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('demanda-001', 'demanda', 'Demanda Ordinaria Laboral', 'Plantilla para demanda ordinaria en proceso laboral', '**SEÑOR**
**JUEZ [NÚMERO] LABORAL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda Ordinaria Laboral
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE EMPLEADOR/EMPRESA]
**Radicado:** [NÚMERO DE RADICADO]

**[NOMBRE COMPLETO DEL DEMANDANTE]**, mayor de edad, identificado con la cédula de ciudadanía No. **[NÚMERO]** expedida en [LUGAR], actuando en nombre propio y asistido por el apoderado judicial [NOMBRE APODERADO], identificado con la T.P. No. [NÚMERO] del C.S. de la Judicatura, por medio del presente escrito acudo ante su despacho para presentar **DEMANDA ORDINARIA LABORAL** en contra de **[NOMBRE DEL DEMANDADO]**, con el fin de que se condene al pago de las prestaciones sociales y salarios adeudados, con base en los siguientes:

## HECHOS

1. El demandante prestó sus servicios personales para el demandado desde el [FECHA INICIO] hasta el [FECHA FIN], desempeñando el cargo de [CARGO].

2. Durante la vigencia del contrato de trabajo, el demandante devengó un salario mensual de [SALARIO], el cual fue pagado de manera [regular/irregular].

3. El demandado dio por terminado el contrato de trabajo el [FECHA], sin justa causa y sin el pago de las prestaciones sociales correspondientes.

4. A la fecha de presentación de esta demanda, el demandado adeuda al demandante los siguientes conceptos:
   - Cesantías: $[MONTO]
   - Intereses de cesantías: $[MONTO]
   - Prima de servicios: $[MONTO]
   - Vacaciones: $[MONTO]
   - Salarios pendientes: $[MONTO]

## PRETENSIONES

Con base en los hechos expuestos, solicito al Señor Juez:

**PRIMERA:** Declarar que existió un contrato de trabajo entre el demandante y el demandado desde el [FECHA INICIO] hasta el [FECHA FIN].

**SEGUNDA:** Condenar al demandado al pago de las prestaciones sociales adeudadas, así:
- Cesantías: $[MONTO]
- Intereses de cesantías: $[MONTO]
- Prima de servicios: $[MONTO]
- Vacaciones: $[MONTO]
- Salarios pendientes: $[MONTO]
- **TOTAL: $[TOTAL]**

**TERCERA:** Condenar al demandado al pago de intereses moratorios sobre las sumas adeudadas, conforme al artículo 65 del Código Sustantivo del Trabajo.

**CUARTA:** Condenar al demandado al pago de las costas del proceso.

## FUNDAMENTOS DE DERECHO

- Artículos 22, 23, 24 del Código Sustantivo del Trabajo
- Artículos 99, 100, 101, 102 del Código Sustantivo del Trabajo
- Artículo 65 del Código Sustantivo del Trabajo (sanción moratoria)
- Artículo 28 del Código Procesal del Trabajo

## PRUEBAS

Solicito se decreten y practiquen las siguientes pruebas:
1. **Documentales:** Contrato de trabajo, certificados de existencia y representación, extractos bancarios.
2. **Testimoniales:** Declaración de [NOMBRES DE TESTIGOS].
3. **Periciales:** Peritaje contable si fuere necesario.

## ANEXOS

1. Copia de la cédula de ciudadanía del demandante
2. Copia del contrato de trabajo
3. Certificados de existencia y representación del demandado
4. [Otros documentos]

## CUANTÍA

La cuantía de la presente demanda es de **$[TOTAL]**, por lo cual es competente este despacho.

## NOTIFICACIONES

Recibiré notificaciones en:
- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

El demandado será notificado en:
- **Dirección:** [DIRECCIÓN DEL DEMANDADO]

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]

**[NOMBRE DEL APODERADO]**
T.P. No. [NÚMERO] del C.S. de la Judicatura', 'demandante,demandado,juzgado,pretensiones', 'laboral', '1', '2026-12-06 23:23:35', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('f463d06c-636c-4701-8884-e9b5c9c42e1c', 'tutela', 'Tutela por derecho a la educación', 'Acción de tutela para proteger el derecho fundamental a la educación cuando una institución educativa niega el servicio o impone barreras de acceso.', '**SEÑOR**
**JUEZ CONSTITUCIONAL DE TURNO**
**[CIUDAD]**

**Referencia:** Acción de Tutela
**Derecho vulnerado:** Educación (Art. 67 C.P.)
**Accionante:** [NOMBRE_DEL_ACCIONANTE]
**Accionado:** [NOMBRE_DE_LA_INSTITUCIÓN_EDUCATIVA]

Yo, **[NOMBRE_DEL_ACCIONANTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, interpongo **ACCIÓN DE TUTELA** contra **[NOMBRE_DE_LA_INSTITUCIÓN_EDUCATIVA]**, para proteger mi derecho fundamental a la **EDUCACIÓN**.

### HECHOS

1. Me encuentro matriculado en **[NOMBRE_DE_LA_INSTITUCIÓN]** desde **[AÑO]**.
2. La institución ha **[NEGADO_LA_MATRÍCULA/IMPUESTO_BARRERAS/COBRADO_PENSIONES_EXCESIVAS]**.
3. Esta situación vulnera mi derecho a la educación y mi proyecto de vida.

### FUNDAMENTOS DE DERECHO

- **Artículo 67 de la Constitución Política**: Derecho a la educación.
- **Ley 115 de 1994**: Ley General de Educación.
- **Sentencia T-302 de 2012**: Prohibición de negar servicio por falta de pago.

### PRETENSIÓN

Solicito se ordene a **[NOMBRE_DE_LA_INSTITUCIÓN_EDUCATIVA]** que en el término de **48 horas** proceda a **[MATRICULAR/PERMITIR_EL_ACCESO/RESTABLECER_EL_DERECHO]**.

Atentamente,

**[NOMBRE_DEL_ACCIONANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**', 'NOMBRE_DEL_ACCIONANTE,NÚMERO_DE_CÉDULA,NOMBRE_DE_LA_INSTITUCIÓN_EDUCATIVA,AÑO,CIUDAD', 'constitucional', '1', '2026-12-09 21:06:04', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('fam-001', 'demanda', 'Demanda de divorcio de mutuo acuerdo', 'Cuando ambos cónyuges están de acuerdo con el divorcio', '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de divorcio de mutuo acuerdo
**Demandantes:** [NOMBRE CÓNYUGE 1] y [NOMBRE CÓNYUGE 2]

Los suscritos, **[NOMBRE CÓNYUGE 1]** y **[NOMBRE CÓNYUGE 2]**, identificados con las cédulas de ciudadanía No. [NÚMEROS], presentamos **DEMANDA DE DIVORCIO DE MUTUO ACUERDO**:

## HECHOS

1. Contrajimos matrimonio el [FECHA].
2. De este matrimonio [hay/no hay] hijos [menores/mayores].
3. Estamos de mutuo acuerdo en solicitar el divorcio.

## ACUERDO

1. **Custodia:** [DESCRIBIR]
2. **Cuota alimentaria:** [MONTO]
3. **Régimen de visitas:** [DESCRIBIR]
4. **Sociedad conyugal:** [Liquidada/por liquidar]

## PRETENSIONES

Decretar el divorcio de mutuo acuerdo y aprobar el acuerdo presentado.

## FUNDAMENTOS

- Artículo 154, numeral 9, del Código Civil, modificado por el artículo 6 de la Ley 25 de 1992

Atentamente,

**[NOMBRE CÓNYUGE 1]** - C.C. No. [NÚMERO]
**[NOMBRE CÓNYUGE 2]** - C.C. No. [NÚMERO]', 'cónyuges,hijos,acuerdo', 'familia', '1', '2026-12-07 00:00:55', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('fam-002', 'demanda', 'Demanda de custodia y cuidado personal', 'Para obtener la custodia de un menor', '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de custodia y cuidado personal
**Demandante:** [NOMBRE COMPLETO]
**Menor:** [NOMBRE DEL MENOR]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, en calidad de [padre/madre] del menor [NOMBRE DEL MENOR], presento **DEMANDA DE CUSTODIA Y CUIDADO PERSONAL**:

## HECHOS

1. Soy [padre/madre] del menor [NOMBRE], nacido el [FECHA].
2. [DESCRIBIR LA SITUACIÓN ACTUAL Y POR QUÉ SE SOLICITA LA CUSTODIA]

## PRETENSIONES

**PRIMERA:** Fijar la custodia y cuidado personal del menor a mi favor.

**SEGUNDA:** Fijar régimen de visitas para el otro progenitor.

**TERCERA:** Fijar cuota alimentaria.

## FUNDAMENTOS

- Artículo 44 de la Constitución Política
- Ley 1098 de 2006 (Código de Infancia y Adolescencia)
- Principio del interés superior del menor

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'demandante,menor,otro_progenitor', 'familia', '1', '2026-12-07 00:00:55', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('fam-003', 'demanda', 'Demanda de cuota alimentaria', 'Para fijar cuota alimentaria a favor de hijos', '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de cuota alimentaria
**Demandante:** [NOMBRE DEL MENOR], representado por [NOMBRE DEL REPRESENTANTE]
**Demandado:** [NOMBRE DEL ALIMENTANTE]

En representación del menor [NOMBRE], presento **DEMANDA DE CUOTA ALIMENTARIA**:

## HECHOS

1. El menor es hijo del demandado.
2. El demandado no ha cumplido con su obligación alimentaria.
3. Las necesidades del menor incluyen: alimentación, salud, educación, vivienda.

## PRETENSIONES

Fijar cuota alimentaria de $[MONTO] mensual.

## FUNDAMENTOS

- Artículo 44 de la Constitución Política
- Código Civil (arts. 411 y ss.)

Atentamente,

**[NOMBRE DEL REPRESENTANTE]**
C.C. No. [NÚMERO]', 'demandante,alimentante,menor', 'familia', '1', '2026-12-07 00:00:56', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('fam-004', 'demanda', 'Demanda de filiación', 'Para que se declare judicialmente la paternidad/maternidad', '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de filiación
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DEL PRESUNTO PADRE/MADRE]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento **DEMANDA DE FILIACIÓN**:

## HECHOS

1. [DESCRIBIR LOS HECHOS QUE SUSTENTAN LA FILIACIÓN]

## PRETENSIONES

**PRIMERA:** Declarar la filiación.

**SEGUNDA:** Ordenar prueba de ADN.

**TERCERA:** Fijar cuota alimentaria retroactiva.

## FUNDAMENTOS

- Artículo 42 de la Constitución Política
- Ley 721 de 2001

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'demandante,demandado,menor', 'familia', '1', '2026-12-07 00:00:56', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('fam-005', 'demanda', 'Demanda de sucesión intestada familiar', 'Sucesión de un causante con herederos familiares', '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Sucesión intestada
**Causante:** [NOMBRE DEL DIFUNTO]

Los herederos del señor(a) [NOMBRE DEL CAUSANTE], fallecido(a) el [FECHA], presentamos **DEMANDA DE SUCESIÓN INTESTADA**:

## HECHOS

1. El causante falleció el [FECHA] sin testamento.
2. Los herederos somos: [LISTAR].
3. Los bienes son: [LISTAR].

## PRETENSIONES

Abrir la sucesión, declarar herederos y adjudicar bienes.

Atentamente,

**[NOMBRES DE LOS HEREDEROS]**', 'herederos,causante,bienes', 'familia', '1', '2026-12-07 00:00:56', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('lab-002', 'demanda', 'Demanda por despido sin justa causa', 'Cuando el empleador termina el contrato sin justa causa y no paga indemnización', '**SEÑOR**
**JUEZ [NÚMERO] LABORAL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda por despido sin justa causa
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DEL EMPLEADOR/EMPRESA]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento demanda ordinaria laboral contra [EMPLEADOR] por despido sin justa causa, con base en los siguientes:

## HECHOS

1. Presté servicios para el demandado desde [FECHA INICIO] hasta [FECHA FIN], desempeñando el cargo de [CARGO].

2. Devengaba un salario mensual de $[SALARIO].

3. El demandado dio por terminado el contrato el [FECHA], sin justa causa y sin el pago de la indemnización correspondiente.

## PRETENSIONES

**PRIMERA:** Declarar la existencia del contrato de trabajo.

**SEGUNDA:** Condenar al pago de:
- Indemnización por despido sin justa causa (art. 64 CST)
- Cesantías e intereses
- Prima de servicios
- Vacaciones
- Salarios pendientes

**TOTAL APROXIMADO:** $[MONTO]

## FUNDAMENTOS DE DERECHO

- Artículos 22, 23, 24 del CST
- Artículos 64, 65 del CST (indemnización y sanción moratoria)
- Artículos 99, 100, 101, 102 del CST

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]', 'demandante,empleador,fecha_despido,salario', 'laboral', '1', '2026-12-07 00:00:52', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('lab-003', 'demanda', 'Demanda por acoso laboral', 'Cuando el trabajador sufre acoso laboral conforme a la Ley 1010 de 2006', '**SEÑOR**
**JUEZ LABORAL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda por acoso laboral (Ley 1010 de 2006)
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DEL ACOSADOR] y [NOMBRE DE LA EMPRESA]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento demanda por acoso laboral contra [ACOSADOR] y [EMPRESA], con base en los siguientes:

## HECHOS

1. Desde [FECHA] he sido víctima de conductas de acoso laboral por parte de [NOMBRE DEL ACOSADOR].

2. Las conductas incluyen: [DESCRIBIR: maltrato verbal, aislamiento, sobrecarga de trabajo, etc.]

3. Estas conductas han afectado mi salud física y mental, según certificados médicos adjuntos.

4. Agoté el procedimiento de conciliación ante el Comité de Convivencia Laboral el [FECHA], sin resultado positivo.

## PRETENSIONES

**PRIMERA:** Declarar la existencia de acoso laboral.

**SEGUNDA:** Condenar al acosador y a la empresa al pago de perjuicios materiales y morales.

**TERCERA:** Ordenar medidas de protección.

## FUNDAMENTOS DE DERECHO

- Ley 1010 de 2006 (acoso laboral)
- Decreto 1353 de 2013
- Artículos 1, 2, 3 de la Ley 1010 de 2006

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]', 'demandante,acosador,empresa,hechos_acoso', 'laboral', '1', '2026-12-07 00:00:52', null);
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
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('poder-001', 'poder', 'Poder Especial para Apoderado Judicial', 'Plantilla de poder especial para apoderar abogado en un proceso judicial', '**PODER ESPECIAL**

Yo, **[NOMBRE COMPLETO DEL PODERDANTE]**, mayor de edad, identificado con la cédula de ciudadanía No. **[NÚMERO]** expedida en [LUGAR], en mi calidad de [CALIDAD: accionante/demandante/apoderado], por medio del presente documento confiero **PODER ESPECIAL** al abogado **[NOMBRE DEL APODERADO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]** y portador de la Tarjeta Profesional No. **[NÚMERO]** del Consejo Superior de la Judicatura, para que en mi nombre y representación actúe en el proceso de la referencia.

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
10. **Revocar** la sustitución que hubiere hecho.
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
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-003', 'demanda', 'Solicitud de pruebas', 'Para solicitar al juez que decrete pruebas en el proceso', '**SEÑOR**
**[JUEZ O MAGISTRADO]**
**[DESPACHO]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Solicitud de pruebas
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito respetuosamente se decreten las siguientes pruebas:

## PRUEBAS SOLICITADAS

1. **Documental:** [DESCRIBIR DOCUMENTO]
2. **Testimonial:** Declaración de [NOMBRE], identificado con c.c. No. [NÚMERO], quien reside en [DIRECCIÓN].
3. **Pericial:** [DESCRIBIR PERITAJE]
4. **Inspección judicial:** [DESCRIBIR]

## FUNDAMENTOS

- [Normas probatorias aplicables según el código de procedimiento]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'solicitante,proceso,pruebas', 'procedimental', '1', '2026-12-07 00:00:57', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-004', 'demanda', 'Solicitud de copias y certificaciones', 'Para solicitar copias de actuaciones o certificaciones al juzgado', '**SEÑOR**
**[JUEZ O SECRETARIO]**
**[DESPACHO]**
**[CIUDAD]**

**Referencia:** Solicitud de copias
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito respetuosamente se me expidan copias [simples/auténticas] de:

## DOCUMENTOS SOLICITADOS

1. [Describir documento 1]
2. [Describir documento 2]

## FINALIDAD

[DESCRIBIR LA FINALIDAD]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'solicitante,proceso,documentos', 'procedimental', '1', '2026-12-07 00:00:57', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-005', 'demanda', 'Conciliación extrajudicial', 'Solicitud de conciliación extrajudicial en centro de conciliación', '**SOLICITUD DE CONCILIACIÓN EXTRAJUDICIAL**

**Señores:**
**[NOMBRE DEL CENTRO DE CONCILIACIÓN]**
**[CIUDAD]**

**Solicitante:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Convocado:** [NOMBRE DE LA CONTRAPARTE]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito se cite a conciliación extrajudicial a [NOMBRE DE LA CONTRAPARTE], con el fin de llegar a un acuerdo sobre:

## PRETENSIÓN

[DESCRIBIR LA PRETENSIÓN DE MANERA CLARA]

## HECHOS

1. [Hecho 1]
2. [Hecho 2]
3. [Hecho 3]

## FUNDAMENTOS

- Ley 640 de 2001
- Ley 23 de 1991

## NOTIFICACIONES

- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Email:** [EMAIL]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'solicitante,contraparte,pretension', 'procedimental', '1', '2026-12-07 00:00:57', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-006', 'demanda', 'Memorial de traslado', 'Para solicitar el traslado de un proceso a otro despacho', '**SEÑOR**
**[JUEZ ACTUAL]**
**[DESPACHO ACTUAL]**
**[CIUDAD]**

**Referencia:** Solicitud de traslado
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito respetuosamente el traslado del proceso de la referencia al [JUZGADO/DESPACHO DESTINO], con base en los siguientes:

## MOTIVOS

1. [DESCRIBIR LOS MOTIVOS DEL TRASLADO: competencia, conexidad, etc.]

## FUNDAMENTOS

- [Normas de competencia aplicables]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'solicitante,proceso,razon_traslado', 'procedimental', '1', '2026-12-07 00:00:58', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('proc-007', 'recurso', 'Recurso de Queja', 'Cuando se niega el recurso de apelación', '**SEÑOR**
**[JUEZ SUPERIOR]**
**[CIUDAD]**

**Referencia:** Recurso de Queja
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, interpongo **RECURSO DE QUEJA** porque el juez inferior negó el recurso de apelación interpuesto contra [AUTO/SENTENCIA] de [FECHA].

## MOTIVOS

1. El recurso de apelación fue interpuesto en tiempo y forma.
2. El juez inferior lo negó indebidamente.

## FUNDAMENTOS DE DERECHO

- Artículo 352 del Código General del Proceso

## PRETENSIONES

**PRIMERA:** Conceder el recurso de apelación.
**SEGUNDA:** Elevar el expediente al superior.

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', 'recurrente,auto_nega_apelacion', 'procedimental', '1', '2026-12-07 00:19:12', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('recurso-001', 'recurso', 'Recurso de Reposición', 'Plantilla para recurso de reposición contra providencias judiciales', '**SEÑOR**
**[JUEZ O MAGISTRADO]**
**[DESPACHO JUDICIAL]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Recurso de Reposición
**Radicado:** [NÚMERO DE RADICADO]
**Recurre:** [NOMBRE COMPLETO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, actuando en calidad de [CALIDAD PROCESAL] dentro del proceso de la referencia, por medio del presente escrito y dentro del término legal establecido, interpongo **RECURSO DE REPOSICIÓN** contra el [AUTO/AUTO DE FECHA] proferido por su despacho el [FECHA DEL AUTO], con el fin de que sea revocado y se tome la decisión que solicito, con base en los siguientes:

## MOTIVOS DE INCONFORMIDAD

Considero que el auto recurrido debe ser revocado por las siguientes razones:

**PRIMERA:** [Exponer la primera razón de inconformidad con argumentos de hecho y de derecho]

**SEGUNDA:** [Exponer la segunda razón]

**TERCERA:** [Exponer la tercera razón]

## PRETENSIONES DEL RECURSO

Con base en lo expuesto, solicito al Señor [JUEZ/MAGISTRADO]:

**PRIMERA:** Tener por interpuesto en tiempo y forma el presente recurso de reposición.

**SEGUNDA:** Revocar el auto de [FECHA] proferido dentro del proceso de la referencia.

**TERCERA:** En su lugar, adoptar la siguiente decisión: [DESCRIBIR LA DECISIÓN SOLICITADA].

**CUARTA:** Decretar las pruebas que considere pertinentes para resolver el recurso.

## FUNDAMENTOS DE DERECHO

- Artículo 31 de la Constitución Política (doble instancia)
- Artículo 318 del Código General del Proceso
- [Normas específicas aplicables al caso]

## PRUEBAS

Solicito se tengan en cuenta las siguientes pruebas:
1. [Prueba 1]
2. [Prueba 2]

## ANEXOS

1. [Documentos soporte]

## NOTIFICACIONES

Recibiré notificaciones en:
- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]
[T.P. No. si es apoderado]', 'recurrente,auto_recurre,razones', 'procedimental', '1', '2026-12-06 23:23:36', null);
insert into "plantillas" ("id", "tipo", "nombre", "descripcion", "contenido", "campos_requeridos", "area", "activo", "created_at", "usuario_id") values ('tutela-001', 'tutela', 'Acción de Tutela Estándar', 'Plantilla base para acción de tutela por vulneración de derechos fundamentales', '**SEÑOR**
**JUEZ CONSTITUCIONAL**
**[CIUDAD]**

**Referencia:** Acción de Tutela
**Accionante:** [NOMBRE COMPLETO], identificado con c.c. No. [NÚMERO]
**Accionado:** [ENTIDAD/PERSONA]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]** expedida en [LUGAR], en ejercicio del derecho constitucional de acción de tutela consagrado en el artículo 86 de la Constitución Política y regulado por el Decreto 2591 de 1991, acudo ante su despacho para interponer **ACCIÓN DE TUTELA** en contra de **[ACCIONADO]**, con el fin de que se protejan mis derechos fundamentales a **[DERECHO VULNERADO]**, los cuales han sido vulnerados por la entidad accionada, con base en los siguientes:

## HECHOS

1. [Describir hecho 1 con fecha y detalles]
2. [Describir hecho 2]
3. [Describir hecho 3]
4. [Continuar con los hechos relevantes]

## DERECHOS VULNERADOS

Considero que la entidad accionada ha vulnerado mis derechos fundamentales a:
- **[DERECHO 1]** (artículo [NÚMERO] de la Constitución Política)
- **[DERECHO 2]** (artículo [NÚMERO] de la Constitución Política)

## PRETENSIONES

Con base en lo expuesto, solicito al Señor Juez Constitucional:

**PRIMERA:** Ordenar a **[ACCIONADO]** la protección inmediata de mis derechos fundamentales a [DERECHOS].

**SEGUNDA:** Ordenar a **[ACCIONADO]** que en el término de 48 horas proceda a [ACCIÓN ESPECÍFICA].

**TERCERA:** Decretar las pruebas que considere pertinentes.

## FUNDAMENTOS DE DERECHO

Invoco como fundamentos de derecho:
- Artículo 86 de la Constitución Política
- Decreto 2591 de 1991
- [Normas aplicables al caso]

## ANEXOS

1. [Documento 1]
2. [Documento 2]
3. Copia de mi cédula de ciudadanía

## NOTIFICACIONES

Recibiré notificaciones en:
- **Dirección:** [DIRECCIÓN COMPLETA]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

El accionado será notificado en:
- **Dirección:** [DIRECCIÓN DEL ACCIONADO]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO] de [LUGAR]', 'accionante,accionado,derecho_vulnerado,hechos', 'constitucional', '1', '2026-12-06 23:23:35', null);
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-001', 'calculadoras', 'Calculadora de Intereses Moratorios Civiles', 'Calcula intereses moratorios civiles con verificación de tasa de usura', '[{"key":"capital_adeudado","label":"Capital adeudado","obligatorio":true},{"key":"fecha_mora","label":"Fecha de constitución en mora","obligatorio":true},{"key":"fecha_corte","label":"Fecha de corte para el cálculo","obligatorio":true},{"key":"tasa_interes","label":"Tasa de interés pactada o legal aplicable","obligatorio":true}]', 'Actúa como abogado civilista especializado en liquidación de obligaciones colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Capital adeudado: {{capital_adeudado}}
- Fecha de constitución en mora: {{fecha_mora}}
- Fecha de corte para el cálculo: {{fecha_corte}}
- Tasa de interés pactada o legal aplicable: {{tasa_interes}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Civil, arts. 1608 y 1617 (interés legal civil del 6% anual salvo pacto distinto) y límites de la tasa de usura fijados por la Superintendencia Financiera.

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
2. Aplicar la tasa pactada o, en su defecto, el interés legal civil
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

TONO: Técnico y numérico, con exactitud en las fechas.', 'Verifica la tasa de usura certificada vigente en la fecha de cálculo; un interés que la exceda puede ser reducido de oficio por el juez.', 'calculadoras', '1', '1', '2026-12-07 03:08:55');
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
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-010', 'calculadoras', 'Calculadora de Intereses de Mora Tributarios (DIAN)', 'Liquidación de intereses moratorios tributarios', '[{"key":"impuesto_adeudado","label":"Impuesto adeudado","obligatorio":true},{"key":"fecha_vencimiento","label":"Fecha de vencimiento de la obligación","obligatorio":true},{"key":"fecha_pago","label":"Fecha de pago efectivo","obligatorio":true},{"key":"tasa_bancaria","label":"Tasa de interés bancario corriente vigente en cada periodo"}]', 'Actúa como abogado tributarista especializado en liquidación de obligaciones fiscales colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Impuesto adeudado: {{impuesto_adeudado}}
- Fecha de vencimiento de la obligación: {{fecha_vencimiento}}
- Fecha de pago efectivo: {{fecha_pago}}
- Tasa de interés bancario corriente vigente en cada periodo: {{tasa_bancaria}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Estatuto Tributario, art. 635 (interés moratorio tributario liquidado a la tasa de usura vigente, según reforma de la Ley 1819 de 2016).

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
1. Calcular el número de días de mora entre el vencimiento y el pago efectivo
2. Aplicar la tasa de interés moratorio tributario vigente en cada periodo (puede variar trimestralmente)
3. Generar tabla de liquidación por tramos si la tasa cambió durante el periodo de mora
4. Presentar el total de intereses moratorios a pagar a la DIAN

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada
2. Tabla de liquidación por tramos de tasa
3. Total de intereses de mora
4. Observación sobre la variabilidad trimestral de la tasa

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico.', 'La tasa de interés moratorio tributario en Colombia se actualiza y certifica periódicamente por la DIAN; verifica la tasa vigente exacta para cada tramo del periodo de mora, pues no es constante en el tiempo.', 'calculadoras', '10', '1', '2026-12-07 03:08:57');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-011', 'calculadoras', 'Calculadora de Pensión de Vejez (Régimen de Prima Media)', 'Estimación del monto de pensión en Colpensiones', '[{"key":"semanas_cotizadas","label":"Semanas cotizadas totales","obligatorio":true},{"key":"ibl","label":"Ingreso base de liquidación (IBL) estimado","obligatorio":true},{"key":"edad","label":"Edad del afiliado","obligatorio":true},{"key":"regimen","label":"Régimen pensional (prima media o ahorro individual)"}]', 'Actúa como abogado especializado en seguridad social y pensiones colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Semanas cotizadas totales: {{semanas_cotizadas}}
- Ingreso base de liquidación (IBL) estimado: {{ibl}}
- Edad del afiliado: {{edad}}
- Régimen pensional (prima media o ahorro individual): {{regimen}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Ley 100 de 1993 y sus reformas sobre el cálculo del monto de la pensión de vejez en el régimen de prima media (Colpensiones).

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
1. Calcular el ingreso base de liquidación (IBL) con el promedio de los últimos 10 años o toda la vida laboral, el que sea más favorable
2. Aplicar la tasa de reemplazo correspondiente según las semanas cotizadas
3. Verificar que se cumplan los requisitos mínimos de edad y semanas para acceder a la pensión
4. Presentar una estimación del monto mensual de la pensión

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada
2. Cálculo del IBL
3. Tasa de reemplazo aplicada
4. Estimación del monto de la pensión
5. Advertencia sobre el carácter estimativo del cálculo

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con advertencia expresa sobre el carácter aproximado.', 'Este es un cálculo estimativo orientativo; el monto final de la pensión lo determina Colpensiones o el fondo privado con base en la historia laboral certificada completa, que puede diferir de esta estimación.', 'calculadoras', '11', '1', '2026-12-07 03:08:58');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-012', 'calculadoras', 'Calculadora de Liquidación de Crédito Hipotecario en UVR', 'Conversión y liquidación de crédito en UVR', '[{"key":"saldo_inicial","label":"Saldo inicial del crédito en UVR o pesos","obligatorio":true},{"key":"tasa_remuneratoria","label":"Tasa de interés remuneratoria pactada","obligatorio":true},{"key":"valor_uvr","label":"Valor de la UVR en la fecha de corte","obligatorio":true},{"key":"cuotas_pagadas","label":"Cuotas pagadas hasta la fecha"}]', 'Actúa como abogado especializado en créditos hipotecarios de vivienda colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Saldo inicial del crédito en UVR o pesos: {{saldo_inicial}}
- Tasa de interés remuneratoria pactada: {{tasa_remuneratoria}}
- Valor de la UVR en la fecha de corte: {{valor_uvr}}
- Cuotas pagadas hasta la fecha: {{cuotas_pagadas}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Ley 546 de 1999 (régimen de financiación de vivienda a largo plazo en UVR) y normas de la Superintendencia Financiera sobre topes de tasas hipotecarias.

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
1. Convertir el saldo en UVR a pesos según el valor de la UVR en la fecha de corte
2. Calcular los intereses causados sobre el saldo en el periodo
3. Verificar que la tasa aplicada no exceda los topes legales para créditos de vivienda
4. Presentar el saldo actualizado y el detalle de la conversión

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada
2. Conversión UVR a pesos
3. Intereses causados
4. Saldo actualizado
5. Verificación de topes legales

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico.', 'El valor de la UVR se certifica diariamente por el Banco de la República; usa el valor exacto correspondiente a la fecha de corte específica del cálculo, no un promedio aproximado.', 'calculadoras', '12', '1', '2026-12-07 03:08:58');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-013', 'calculadoras', 'Calculadora de Valor Presente de Indemnizaciones (Lucro Cesante Futuro)', 'Cálculo actuarial de lucro cesante con fórmula jurisprudencial', '[{"key":"ingreso_victima","label":"Ingreso mensual de la víctima","obligatorio":true},{"key":"expectativa_vida","label":"Expectativa de vida probable restante","obligatorio":true},{"key":"tasa_tecnica","label":"Tasa de interés técnico aplicada por la jurisprudencia (6% anual)"},{"key":"incapacidad","label":"Porcentaje de incapacidad si aplica"}]', 'Actúa como abogado especializado en responsabilidad civil y cálculo actuarial colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Ingreso mensual de la víctima: {{ingreso_victima}}
- Expectativa de vida probable restante: {{expectativa_vida}}
- Tasa de interés técnico aplicada por la jurisprudencia (6% anual): {{tasa_tecnica}}
- Porcentaje de incapacidad si aplica: {{incapacidad}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Jurisprudencia de la Corte Suprema de Justicia y el Consejo de Estado sobre la fórmula matemática actuarial para el cálculo del lucro cesante futuro (fórmula de renta con tasa de interés técnico del 6% anual).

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
1. Aplicar la fórmula actuarial estándar de renta temporal o vitalicia según corresponda
2. Ajustar el ingreso base por el porcentaje de incapacidad si es parcial
3. Calcular el valor presente descontado a la tasa de interés técnico del 6% anual
4. Presentar el resultado desglosado en lucro cesante consolidado (pasado) y futuro

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada
2. Fórmula actuarial aplicada
3. Cálculo del lucro cesante consolidado
4. Cálculo del lucro cesante futuro
5. Total indemnizatorio estimado

ENTREGA FINAL (en este orden):
A) Datos de entrada y supuestos.
B) Cálculo paso a paso en tabla y resultado final.
C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
- No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
- Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
- Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
- Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con transparencia sobre la fórmula utilizada.', 'Esta es una estimación orientativa basada en la fórmula jurisprudencial estándar; el juez puede ajustar variables como la expectativa de vida (tablas de mortalidad vigentes) o el porcentaje de incapacidad según la pericia médica del caso concreto.', 'calculadoras', '13', '1', '2026-12-07 03:08:58');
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
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-017', 'calculadoras', 'Calculadora de Retención en la Fuente sobre Honorarios', 'Cálculo de retención en la fuente aplicable a pagos por servicios profesionales', '[{"key":"valor_honorarios","label":"Valor bruto de los honorarios","obligatorio":true},{"key":"tipo_contribuyente","label":"Tipo de contribuyente (persona natural o jurídica)","obligatorio":true},{"key":"declarante_renta","label":"¿Es declarante de renta?","obligatorio":true},{"key":"aporta_seguridad_social","label":"¿Aporta a seguridad social sobre el 40%?","obligatorio":true}]', 'Actúa como abogado tributarista especializado en retención en la fuente colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Valor bruto de los honorarios: {{valor_honorarios}}
- Tipo de contribuyente (persona natural o jurídica): {{tipo_contribuyente}}
- ¿Es declarante de renta?: {{declarante_renta}}
- ¿Aporta a seguridad social sobre el 40%?: {{aporta_seguridad_social}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Estatuto Tributario, arts. 368 y 437 (retención en la fuente sobre honorarios). Decreto 1625 de 2016. La tarifa general es del 11%, pero se reduce al 4% si el beneficiario aporta a seguridad social sobre el 40% de los ingresos y es declarante de renta.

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
1. Determinar si el pago supera el umbral mínimo para practicar retención (27 UVT para personas naturales, 4 UVT para jurídicas) 2. Verificar si aplica tarifa general (11%) o reducida (4%) según condiciones del beneficiario 3. Calcular el monto de la retención 4. Presentar el valor neto a pagar después de la retención

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (valor, tipo contribuyente, condiciones) 2. Verificación de umbral mínimo 3. Tarifa aplicable (11% o 4%) 4. Cálculo de la retención 5. Valor neto a pagar

ENTREGA FINAL (en este orden): A) Datos de entrada y supuestos. B) Cálculo paso a paso en tabla y resultado final. C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con precisión en los umbrales UVT.', 'Los umbrales en UVT se actualizan anualmente; verifica el valor de la UVT vigente en el año gravable correspondiente. La retención en la fuente no es un impuesto definitivo, sino un anticipo del impuesto de renta.', 'calculadoras', '3', '1', '2026-12-07 22:53:48');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-018', 'calculadoras', 'Calculadora de IVA Descontable y Bimestral', 'Liquidación bimestral de IVA con determinación de saldo a pagar o a favor', '[{"key":"ventas_gravadas","label":"Total de ventas gravadas con IVA del bimestre","obligatorio":true},{"key":"compras_iva","label":"Total de compras con IVA descontable del bimestre","obligatorio":true},{"key":"tasa_iva","label":"Tasa de IVA aplicable (19%, 5%, 0%)","obligatorio":true},{"key":"saldo_anterior","label":"Saldo a favor o en contra del bimestre anterior"}]', 'Actúa como abogado tributarista especializado en IVA colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Total de ventas gravadas con IVA del bimestre: {{ventas_gravadas}}
- Total de compras con IVA descontable del bimestre: {{compras_iva}}
- Tasa de IVA aplicable (19%, 5%, 0%): {{tasa_iva}}
- Saldo a favor o en contra del bimestre anterior: {{saldo_anterior}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Estatuto Tributario, arts. 420, 468, 484 y 488 sobre IVA, impuestos descontables y periodicidad bimestral. Decreto 1625 de 2016.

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
1. Calcular el IVA generado sobre las ventas gravadas del bimestre 2. Calcular el IVA descontable sobre las compras del bimestre 3. Determinar el saldo (a pagar o a favor) restando el descontable del generado 4. Ajustar con el saldo del bimestre anterior si aplica 5. Presentar el valor a pagar o el saldo a favor

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (ventas, compras, tasa) 2. IVA generado 3. IVA descontable 4. Saldo del bimestre 5. Ajuste con saldo anterior 6. Valor final a pagar o a favor

ENTREGA FINAL (en este orden): A) Datos de entrada y supuestos. B) Cálculo paso a paso en tabla y resultado final. C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con claridad en el saldo final.', 'Solo es descontable el IVA de bienes y servicios relacionados con la actividad gravada del responsable; verifica que las facturas cumplan los requisitos del art. 617 del Estatuto Tributario.', 'calculadoras', '4', '1', '2026-12-07 22:53:49');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-019', 'calculadoras', 'Calculadora de Indemnización por Responsabilidad Fiscal', 'Estimación del monto de la indemnización en proceso de responsabilidad fiscal', '[{"key":"daño_patrimonial","label":"Monto del daño al patrimonio público","obligatorio":true},{"key":"grado_culpa","label":"Grado de culpa (leve, grave, gravísima)","obligatorio":true},{"key":"fecha_hecho","label":"Fecha en que se causó el daño","obligatorio":true},{"key":"fecha_fallo","label":"Fecha del fallo con responsabilidad fiscal"}]', 'Actúa como abogado especializado en responsabilidad fiscal y contratación estatal colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Monto del daño al patrimonio público: {{daño_patrimonial}}
- Grado de culpa (leve, grave, gravísima): {{grado_culpa}}
- Fecha en que se causó el daño: {{fecha_hecho}}
- Fecha del fallo con responsabilidad fiscal: {{fecha_fallo}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Ley 610 de 2000 (responsabilidad fiscal), arts. 3, 33 y 34. Ley 42 de 1993. Jurisprudencia del Consejo de Estado sobre actualización del daño patrimonial.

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
1. Determinar el monto del daño patrimonial causado 2. Actualizar el valor del daño desde la fecha del hecho hasta la fecha del fallo usando IPC del DANE 3. Calcular intereses moratorios si aplica 4. Determinar la responsabilidad solidaria si hay varios responsables 5. Presentar el monto total de la indemnización

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (daño, fechas, grado de culpa) 2. Actualización del daño patrimonial 3. Intereses moratorios si aplican 4. Responsabilidad solidaria si corresponde 5. Monto total de la indemnización

ENTREGA FINAL (en este orden): A) Datos de entrada y supuestos. B) Cálculo paso a paso en tabla y resultado final. C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico, con rigor en la actualización monetaria.', 'La responsabilidad fiscal es independiente de la disciplinaria y la penal; el proceso lo adelanta la Contraloría General de la República. Verifica si hay solidarios y la graduación de la culpa.', 'calculadoras', '5', '1', '2026-12-07 22:53:49');
insert into "prompts" ("id", "categoria", "titulo", "descripcion", "campos", "prompt_base", "advertencia", "area", "orden", "activo", "created_at") values ('calc-020', 'calculadoras', 'Calculadora de Auxilio de Transporte', 'Cálculo del auxilio de transporte mensual según SMLMV', '[{"key":"salario_mensual","label":"Salario mensual del trabajador","obligatorio":true},{"key":"dias_trabajados","label":"Días trabajados en el mes","obligatorio":true},{"key":"smlmv_vigente","label":"Salario mínimo legal mensual vigente","obligatorio":true},{"key":"auxilio_transporte_vigente","label":"Valor del auxilio de transporte vigente","obligatorio":true}]', 'Actúa como abogado laboralista especializado en salario y prestaciones colombiano, con más de 15 años de ejercicio en Colombia, que redacta con precisión técnica, criterio estratégico y lenguaje jurídico colombiano.

CONTEXTO DEL CASO (datos que te entrego):
- Salario mensual del trabajador: {{salario_mensual}}
- Días trabajados en el mes: {{dias_trabajados}}
- Salario mínimo legal mensual vigente: {{smlmv_vigente}}
- Valor del auxilio de transporte vigente: {{auxilio_transporte_vigente}}

MARCO NORMATIVO Y JURISPRUDENCIAL:
Código Sustantivo del Trabajo y decretos anuales que fijan el SMLMV y el auxilio de transporte. Solo aplica a trabajadores que devenguen hasta 2 SMLMV y no utilicen servicio de transporte suministrado por el empleador.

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
1. Verificar si el salario del trabajador es igual o inferior a 2 SMLMV 2. Calcular el auxilio de transporte proporcional a los días trabajados 3. Determinar si el empleador suministra transporte (en cuyo caso no aplica el auxilio) 4. Presentar el valor del auxilio de transporte a pagar

ESTRUCTURA DEL DOCUMENTO:
1. Datos de entrada (salario, días, SMLMV, auxilio vigente) 2. Verificación del umbral (2 SMLMV) 3. Cálculo proporcional 4. Valor del auxilio de transporte

ENTREGA FINAL (en este orden): A) Datos de entrada y supuestos. B) Cálculo paso a paso en tabla y resultado final. C) Verificación con un segundo método y valores oficiales que debo confirmar (fuente y fecha).

REGLAS DE CALIDAD:
No inventes normas, sentencias ni radicados. Si dudas de una cita, escribe [VERIFICAR] y dime qué comprobar; avisa si una norma pudo cambiar.
Separa hechos, supuestos y opiniones; no des por probado lo que no consta en el contexto.
Usa lenguaje jurídico colombiano y protege los datos personales del cliente.
Es un borrador profesional: el abogado revisa y asume la responsabilidad final.

TONO: Técnico y numérico.', 'El auxilio de transporte se paga proporcionalmente a los días trabajados; no se paga durante licencias no remuneradas, incapacidades por enfermedad general (las paga el EPS) ni vacaciones.', 'calculadoras', '6', '1', '2026-12-07 22:53:49');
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
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-014', '14', 'Pensión', 'Colpensiones o fondo privado: ¿cuál te conviene?', 'No hay una respuesta única: depende de tu edad, tu salario y tus semanas.
⚠ El traslado entre regímenes tiene reglas y plazos; cerca de la edad de pensión puede no ser posible.
Antes de decidir, pide asesoría sobre tu caso.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:48.632Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-015', '15', 'Pensión', 'Pide tu historia laboral: errores que pueden costarte años', 'Tu historia laboral muestra las semanas cotizadas.
🔎 A veces faltan semanas porque el empleador no pagó o pagó mal.
🔎 Revisa que aparezcan todos tus empleadores.
Si hay errores, se pueden reclamar. Mientras antes, mejor.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:48.860Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-016', '16', 'Pensión', 'Murió tu esposo/a o compañero/a: ¿tienes derecho a pensión?', 'La pensión de sobrevivientes puede corresponder al cónyuge o compañero/a permanente y a los hijos, según el caso.
Se revisan requisitos como la convivencia y las cotizaciones.
📌 Reúne registro de defunción, registro civil y pruebas de convivencia.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:49.095Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-017', '17', 'Pensión', 'Pensión de invalidez: lo básico', 'Si una enfermedad o accidente te quita parte importante de tu capacidad de trabajar, puedes tener derecho a pensión de invalidez.
Se califica la pérdida de capacidad laboral y se revisan requisitos de cotización.
Guarda tu historia clínica y dictámenes.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:49.322Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-018', '18', 'Pensión', '¿Te negaron la pensión? No es el final', 'Una respuesta negativa suele poder controvertirse.
📌 Revisa por qué te la negaron.
📌 Hay recursos dentro de la misma entidad, con plazos cortos.
📌 Después puede haber otras vías.
No dejes vencer los plazos.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:49.561Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-019', '19', 'Pensión', 'No completaste las semanas: ¿qué opciones hay?', 'Si llegaste a la edad sin las semanas necesarias, no siempre se pierde todo.
Según tu régimen, puede existir una devolución de lo cotizado u otras alternativas.
Antes de pedir cualquier cosa, consulta: lo que elijas puede ser difícil de revertir.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:49.779Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-020', '20', 'Pensión', 'Trabajas por tu cuenta: tu pensión también depende de ti', 'Si eres independiente, tú debes pagar tus aportes a salud, pensión y riesgos si corresponde.
📌 Hazlo todos los meses.
📌 Guarda los comprobantes.
Cada mes sin cotizar es tiempo que no cuenta para tu pensión.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:50.029Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-021', '21', 'Alimentos y familia', 'Cuota alimentaria: ¿hasta cuándo se debe?', 'La obligación alimentaria con los hijos no termina automáticamente a los 18 años.
Puede continuar si el hijo sigue estudiando y depende económicamente de sus padres.
Cada caso se revisa. No dejes de pagar sin una decisión formal.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:50.252Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-022', '22', 'Alimentos y familia', '¿Cómo se fija la cuota de alimentos?', 'La cuota se puede acordar en una conciliación o fijar por un juez.
Se tienen en cuenta dos cosas: lo que necesita el niño y lo que puede pagar quien debe.
📌 Reúne gastos del menor y pruebas de los ingresos del obligado.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:50.475Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-023', '23', 'Alimentos y familia', 'Si no te pagan alimentos, hay consecuencias', 'El incumplimiento de la cuota alimentaria puede acarrear:
⚖ Embargo de una parte del salario
⚖ Reporte en el registro de deudores alimentarios morosos
⚖ Responsabilidad penal en casos de inasistencia alimentaria
Guarda el acta de la cuota y los soportes de lo no pagado.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:50.688Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-024', '24', 'Alimentos y familia', '¿Quieres reducir tu cuota de alimentos?', 'Si tu situación económica cambió de forma importante, puedes pedir reducir la cuota.
⚠ Mientras no haya una decisión, la cuota actual sigue vigente.
⚠ Dejar de pagar por tu cuenta puede traer problemas.
Reúne pruebas del cambio de tu situación.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:50.900Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-025', '25', 'Alimentos y familia', '¿Necesitas aumentar la cuota de alimentos?', 'Si el niño creció, sus gastos subieron o los ingresos del obligado aumentaron, se puede pedir ajustar la cuota.
📌 Anota los gastos reales del menor.
📌 Reúne pruebas de los ingresos del otro padre o madre.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:51.113Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-026', '26', 'Alimentos y familia', 'Custodia y visitas: lo que se tiene en cuenta', 'En custodia y visitas se busca el bienestar del niño, no el gusto de los adultos.
👨‍👩‍👧 Ambos padres conservan responsabilidades.
👨‍👩‍👧 Lo mejor es acordar un régimen claro de visitas.
Si no hay acuerdo, se puede definir con ayuda de una autoridad.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:51.361Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-027', '27', 'Alimentos y familia', 'Divorcio: ¿notaría o juez?', 'Si ambos están de acuerdo, el divorcio puede tramitarse en notaría; si no, se hace ante un juez.
Cuando hay hijos menores, hay requisitos adicionales.
Antes de firmar nada, revisa bien los acuerdos sobre bienes, hijos y alimentos.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:51.565Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-028', '28', 'Alimentos y familia', 'Unión marital de hecho: ¿cuándo genera derechos?', 'Convivir con tu pareja puede generar derechos si la unión es singular y permanente.
La sociedad patrimonial suele exigir 2 años de convivencia.
📌 Guarda pruebas: fotos, mensajes, afiliaciones, testigos y contratos conjuntos.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:51.775Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-029', '29', 'Alimentos y familia', 'Murió un familiar: ¿qué es la sucesión?', 'La sucesión es el trámite para repartir los bienes de quien falleció.
Si hay acuerdo entre herederos, puede hacerse en notaría; si no, ante un juez.
📌 Reúne el registro de defunción, los registros civiles y los papeles de los bienes.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:51.987Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-030', '30', 'Alimentos y familia', 'Violencia en el hogar: tienes opciones', 'Si vives violencia intrafamiliar, puedes pedir medidas de protección en una comisaría de familia.
No tienes que aguantar.
📞 Si estás en peligro ahora, llama al 123.
Guarda mensajes, fotos y denuncias. Tu seguridad es lo primero.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:52.224Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-031', '31', 'Tutela y derechos', '¿Qué es una tutela y para qué sirve?', 'La tutela es un mecanismo para proteger tus derechos fundamentales cuando están siendo vulnerados o amenazados.
✅ No necesitas abogado para presentarla.
✅ El juez debe decidir en un plazo corto, en general 10 días hábiles.
Pero no sirve para todo: depende de tu caso.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:52.438Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-032', '32', 'Tutela y derechos', '¿Cuándo SÍ procede una tutela?', 'Suele proceder cuando:
👉 Se vulnera un derecho fundamental
👉 No tienes otro medio eficaz para protegerlo
👉 Actúas dentro de un tiempo razonable
Si hay otra vía rápida y eficaz, el juez puede decir que no procede.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:52.646Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-033', '33', 'Tutela y derechos', 'Tu EPS te negó un medicamento o cirugía', 'Si tu EPS te niega algo que tu médico ordenó, no te quedes callado.
📌 Pide la negativa por escrito.
📌 Guarda la orden médica y tu historia clínica.
📌 Reclama ante la EPS y la Superintendencia de Salud.
En algunos casos, la tutela puede ser una opción.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:52.854Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-034', '34', 'Tutela y derechos', 'Derecho de petición: te deben responder', 'Puedes pedir información o una decisión a una entidad por escrito.
⏱ Como regla general, deben responder en 15 días hábiles, aunque algunos casos tienen otros plazos.
Si no responden o responden con evasivas, hay mecanismos para reclamar.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:53.060Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-035', '35', 'Tutela y derechos', 'Cómo redactar un derecho de petición', 'Incluye:
👉 Tus datos y dirección de respuesta
👉 Lo que pides, de forma clara
👉 Los hechos que lo motivan
👉 Los documentos que anexas
Guarda siempre la constancia de radicado.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:53.272Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-036', '36', 'Tutela y derechos', 'Estás reportado por una deuda que ya pagaste', 'Si sigues reportado en centrales de riesgo por una deuda que ya pagaste, puedes reclamar.
📌 Pide a la entidad que corrija el reporte.
📌 Guarda el paz y salvo.
Si no corrigen, hay otras vías. Los datos negativos no duran para siempre.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:53.487Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-037', '37', 'Tutela y derechos', 'Compraste algo y no funciona: la garantía existe', 'Los productos deben cumplir lo que prometen. Si fallan, tienes derecho a reclamar la garantía.
🧾 Guarda factura y empaque.
🧾 Reclama por escrito.
Si no te atienden, puedes acudir a la Superintendencia de Industria y Comercio.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:53.750Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-038', '38', 'Tutela y derechos', 'Te citaron a una audiencia de conciliación: no la ignores', 'Si te citan a conciliación, atender la cita suele ser importante.
Faltar sin justificación puede traer consecuencias, según el caso.
📌 Lleva tus documentos y piensa qué propuesta puedes aceptar.
Un buen acuerdo puede ahorrarte un proceso largo.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:53.966Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-039', '39', 'Deudas y cobros', 'Te llaman a toda hora a cobrar: hay horarios', 'La ley limita cuándo pueden contactarte para cobrarte.
📞 En general, de lunes a viernes de 7 a. m. a 7 p. m. y sábados de 8 a. m. a 3 p. m.
📞 No domingos ni festivos.
Si lo incumplen, guarda capturas y registros de llamadas.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:54.171Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-040', '40', 'Deudas y cobros', 'Lo que un cobrador NO puede hacer', 'Pueden recordarte tu deuda, pero no deben:
🚫 Amenazarte o insultarte
🚫 Hablar de tu deuda con tu familia o jefe para presionarte
🚫 Hacerse pasar por abogados o autoridades
Si lo hacen, guarda las pruebas.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:54.394Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-041', '41', 'Deudas y cobros', '¿Tu deuda ya prescribió?', 'Las deudas no se cobran para siempre. Los títulos como pagarés y letras de cambio tienen plazos de prescripción.
⏳ Pero la prescripción se puede interrumpir.
⏳ Y no todas las deudas prescriben igual.
Antes de asumir que prescribió, revisa tu caso.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:54.605Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-042', '42', 'Deudas y cobros', 'La prescripción no se declara sola', 'Aunque tu deuda esté vieja, el juez no suele declarar la prescripción de oficio: normalmente debe alegarla quien está siendo cobrado.
Por eso, si te demandan, es importante contestar a tiempo.
Ignorar una demanda es el peor error.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:54.814Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-043', '43', 'Deudas y cobros', '¿Te pueden embargar el sueldo?', 'Sí, pero con límites.
💰 El salario mínimo es, en general, inembargable.
💰 Sobre el excedente se puede embargar solo una parte.
💰 Para alimentos, el límite es mayor.
Si te embargaron de más, se puede reclamar.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:55.031Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-044', '44', 'Deudas y cobros', 'Te llegó una demanda por una deuda: haz esto ya', 'No la ignores. En un proceso ejecutivo los plazos son cortos, por ejemplo unos 10 días hábiles para defenderte una vez notificado.
📌 Anota la fecha en que te notificaron.
📌 Reúne tus pagos y documentos.
Dejar vencer el plazo puede costarte caro.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:55.281Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-045', '45', 'Deudas y cobros', 'Si no contestas la demanda, pasa esto', 'Si no respondes a tiempo, el juzgado puede seguir el proceso sin tus argumentos.
En un cobro, eso puede llevar a embargos y a que se ordene seguir adelante con la ejecución.
✅ Contesta dentro del plazo.
✅ Aporta tus pruebas.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:55.493Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-046', '46', 'Deudas y cobros', 'Reporte negativo en centrales: ¿cuánto dura?', 'El dato negativo no dura para siempre. Hay límites de tiempo, que dependen de la mora y de si pagaste.
📌 Pide tu reporte.
📌 Si ya pagaste y sigue ahí, reclama.
Verifica la regla vigente para tu caso.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:55.743Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-047', '47', 'Deudas y cobros', 'Insolvencia de persona natural: una salida cuando no puedes pagar', 'Si debes a varios acreedores y no logras pagar, existe un procedimiento para negociar tus deudas con ellos.
📌 Se tramita ante un centro de conciliación.
📌 Puede detener cobros mientras se negocia, según el caso.
No es para todos; depende de tu situación.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:55.979Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-048', '48', 'Deudas y cobros', 'Vas a firmar como codeudor: lee esto antes', 'Ser codeudor o fiador no es ''solo una firma''.
⚠ Si el deudor no paga, pueden cobrarte a ti.
⚠ Tus bienes y tu historial crediticio pueden verse afectados.
Antes de firmar, lee el documento completo y pregunta por lo que no entiendas.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:56.207Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-049', '49', 'Arriendos', 'Antes de firmar un contrato de arriendo, revisa esto', 'Antes de firmar, verifica:
📝 Valor del canon y cómo se incrementa
📝 Duración y condiciones de terminación
📝 Estado del inmueble, con fotos
📝 Quién paga reparaciones y servicios
Y guarda una copia firmada.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:56.427Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-050', '50', 'Arriendos', '¿Cuánto pueden subirte el arriendo?', 'En vivienda urbana, el canon puede ajustarse una vez cada año y hay un tope relacionado con el IPC.
📌 Revisa lo que dice tu contrato.
📌 Compara con la regla legal vigente.
Si te cobran de más, puedes reclamar.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:56.642Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-051', '51', 'Arriendos', '¿Te piden depósito para arrendar?', 'En vivienda urbana, la ley limita lo que pueden exigirte como garantía en dinero.
Antes de pagar un depósito, pide por escrito el concepto y las condiciones de devolución.
Guarda recibos y copia del contrato.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:56.852Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-052', '52', 'Arriendos', 'Nadie puede sacarte de tu vivienda a la fuerza', 'Aunque debas arriendo, el arrendador no puede sacarte a la fuerza, cambiar guardas ni cortar servicios.
Para recuperar el inmueble debe hacerlo por la vía legal, con un proceso.
Si te están presionando, guarda pruebas y busca orientación.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:57.064Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-053', '53', 'Arriendos', 'Atrasado con el arriendo: qué hacer', 'Si vas atrasado, lo más sensato es:
📞 Hablar con el arrendador
📝 Dejar acuerdos por escrito
🧾 Guardar los comprobantes de pago
El no pago puede llevar a un proceso. Actuar pronto da más opciones.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:57.270Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-054', '54', 'Arriendos', '¿Quién paga las reparaciones del inmueble?', 'En general:
🔧 El arrendador responde por daños estructurales y necesarios.
🔧 El arrendatario por los daños locativos causados por el uso.
Revisa tu contrato y avisa los daños por escrito, con fotos.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:57.488Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-055', '55', 'Arriendos', '¿Quieres terminar tu contrato antes de tiempo?', 'Terminar antes puede generar costos si no sigues el procedimiento.
📅 Revisa el preaviso y las cláusulas de tu contrato.
📅 Avisa siempre por escrito.
Antes de decidir, consulta para saber qué te podrían cobrar.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:57.700Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-056', '56', 'Arriendos', 'Al entregar el inmueble: protege tu dinero', 'Antes de entregar:
📸 Toma fotos y video del estado
📝 Pide acta de entrega firmada
🧾 Paga los servicios y guarda los paz y salvos
Así evitas cobros inesperados después.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:57.920Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-057', '57', 'Situaciones del día a día', 'Tuviste un accidente de tránsito: pasos clave', '👉 Atiende primero a los lesionados y llama a las autoridades.
👉 Toma fotos y datos de los involucrados y testigos.
👉 Reporta a tu aseguradora.
👉 No firmes acuerdos que no entiendas.
Guarda todos los documentos del caso.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:58.161Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-058', '58', 'Situaciones del día a día', 'Compraste por internet y te arrepentiste', 'En compras a distancia, la ley suele dar un plazo corto para retractarte, en general 5 días hábiles.
🛒 Escribe al vendedor cuanto antes.
🛒 Guarda el comprobante.
Hay excepciones; revisa el tipo de producto o servicio.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:58.382Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-059', '59', 'Situaciones del día a día', 'Antes de firmar CUALQUIER contrato', 'No firmes sin revisar:
📝 Quiénes son las partes
📝 Qué te obligas a hacer y a pagar
📝 Cuánto dura y cómo se termina
📝 Multas, intereses y penalidades
Y pide siempre una copia firmada.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:58.582Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-060', '60', 'Situaciones del día a día', '5 señales de que necesitas un abogado', '👉 Te llegó una demanda o citación
👉 Vas a firmar un acuerdo importante
👉 Te despidieron o no te pagan lo debido
👉 Hay plazos corriendo en tu contra
👉 Tienes dudas y mucho en juego
Consultar a tiempo suele costar menos que arreglarlo tarde.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:01:58.792Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-061', '61', 'Derecho Penal', '¿Te denunciaron? Esto es lo que debes hacer', 'Si te llega una citación o denuncia, no entres en pánico.
📌 Lee bien de qué te acusan.
📌 No declares sin tu abogado.
📌 Reúne pruebas que te favorezcan.
📌 Asiste a todas las audiencias.
Ignorar el proceso es el peor error.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:23.167Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-062', '62', 'Derecho Penal', '¿Cuándo prescribe un delito?', 'Los delitos tienen plazos de prescripción según la pena máxima.
⏳ Delitos graves: hasta 20 años.
⏳ Delitos menos graves: entre 3 y 10 años.
⏳ La prescripción se puede interrumpir.
Si crees que tu caso prescribió, consulta antes de asumir.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:23.696Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-063', '63', 'Derecho Penal', '¿Qué es la casa por cárcel?', 'La detención domiciliaria permite cumplir la pena en casa en ciertos casos.
🏠 Requiere condiciones específicas.
🏠 No aplica para todos los delitos.
🏠 El juez decide si te la concede.
Si te condenaron, pregunta si calificas.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:23.925Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-064', '64', 'Derecho Penal', '¿Te capturaron? Tus derechos inmediatos', 'Si te capturan, tienes derechos desde el primer momento:
✅ Ser informado de los motivos.
✅ Llamar a tu abogado o familiar.
✅ Guardar silencio si quieres.
✅ Ser tratado con dignidad.
No firmes nada sin leer y entender.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:24.160Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-065', '65', 'Derecho Penal', '¿Qué es la preacuerdo en un proceso penal?', 'Un preacuerdo es un pacto entre la Fiscalía y el acusado para terminar el proceso más rápido.
⚖ Puede reducir la pena.
⚖ Requiere aceptación del juez.
⚖ No siempre conviene.
Antes de aceptar, analiza las consecuencias con tu abogado.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:24.391Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-066', '66', 'Derecho Penal', '¿Pueden allanar tu casa sin orden judicial?', 'Como regla general, la policía necesita orden judicial para entrar a tu casa.
🚨 Excepciones: flagrancia, riesgo inminente o tu consentimiento.
🚨 Si entran sin orden, puede ser ilegal.
🚨 Anota nombres, horas y lo que pasó.
Si fue ilegal, se puede reclamar.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:24.626Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-067', '67', 'Derecho Penal', '¿Qué pasa si te declaran culpable?', 'Si te condenan, tienes opciones:
📌 Cumplir la pena.
📌 Apelar la decisión.
📌 Pedir beneficios como redención por trabajo o estudio.
📌 Solicitar libertad condicional si aplicas.
No te quedes sin explorar tus opciones.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:24.854Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-068', '68', 'Derecho Penal', '¿Cómo borrar tus antecedentes penales?', 'En Colombia, los antecedentes penales no se ''borran'' fácilmente.
⚠ Se pueden cancelar en casos específicos.
⚠ Requiere cumplir la pena y esperar un tiempo.
⚠ Hay un procedimiento ante la Policía Nacional.
Si ya cumpliste, consulta si puedes solicitar la cancelación.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:25.080Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-069', '69', 'Derecho Comercial', '¿Vas a abrir un negocio? Elige bien el tipo de sociedad', 'El tipo de sociedad que elijas afecta impuestos, responsabilidad y trámites.
🏢 SAS: flexible y popular.
🏢 Ltda: para negocios familiares.
🏢 SA: para empresas grandes.
🏢 Independiente: si trabajas solo.
Antes de constituir, compara ventajas y desventajas.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:25.320Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-070', '70', 'Derecho Comercial', '¿Qué es una SAS y por qué es tan popular?', 'La Sociedad por Acciones Simplificada (SAS) es la forma más usada en Colombia.
✅ Se constituye por documento privado.
✅ Responsabilidad limitada al capital aportado.
✅ Flexible para tomar decisiones.
✅ Fácil de transformar o liquidar.
Ideal para emprendedores y pymes.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:25.587Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-071', '71', 'Derecho Comercial', '¿Tu socio no cumple? Esto puedes hacer', 'Si un socio incumple sus obligaciones, tienes opciones:
📌 Exigir cumplimiento.
📌 Pedir indemnización por daños.
📌 Solicitar la exclusión del socio (si aplica).
📌 Liquidar la sociedad si es grave.
Revisa el acuerdo de socios y los estatutos.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:25.819Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-072', '72', 'Derecho Comercial', '¿Cómo proteger tu marca?', 'Tu marca es un activo valioso. Protégela:
🔍 Regístrala en la Superintendencia de Industria y Comercio.
🔍 Vigila que nadie la use sin permiso.
🔍 Renueva el registro cada 10 años.
🔍 Usa el símbolo ® cuando esté registrada.
No esperar a que alguien te copie.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:26.055Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-073', '73', 'Derecho Comercial', '¿Qué hacer si tu empresa está en crisis?', 'Si tu empresa no puede pagar sus deudas, existe la Ley 1116 de 2006.
📌 Permite reorganización para negociar con acreedores.
📌 Puede detener cobros mientras negocias.
📌 Si no hay salida, existe la liquidación.
Actuar pronto da más opciones.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:26.280Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-074', '74', 'Derecho Comercial', '¿Firmaste un contrato comercial y no cumplen?', 'Si la otra parte no cumple un contrato comercial:
📌 Revisa las cláusulas de incumplimiento.
📌 Notifica por escrito el incumplimiento.
📌 Exige cumplimiento o indemnización.
📌 Si no responde, puede haber arbitraje o proceso judicial.
Guarda el contrato y las pruebas del incumplimiento.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:26.531Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-075', '75', 'Derecho Administrativo', '¿La entidad no responde tu derecho de petición?', 'Si una entidad pública no responde en el plazo legal (generalmente 15 días hábiles):
⚠ Puedes interponer tutela.
⚠ Quejarte ante la Procuraduría.
⚠ Pedir sanciones para el funcionario.
Guarda el radicado y la fecha de envío.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:26.798Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-076', '76', 'Derecho Administrativo', '¿Te negaron una licencia o permiso?', 'Si una entidad te niega un permiso (construcción, funcionamiento, etc.):
📌 Revisa los motivos de la negación.
📌 Puedes interponer recurso de reposición.
📌 Después, apelación ante el superior.
📌 Finalmente, vía judicial si es necesario.
No dejes vencer los plazos.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:27.035Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-077', '77', 'Derecho Administrativo', '¿El Estado te causó un daño? Puedes reclamar', 'Si una entidad pública te causó un daño (por acción u omisión):
⚖ Puedes pedir reparación directa.
⚖ Debes demostrar el daño y el nexo con la entidad.
⚖ Hay plazos para reclamar.
📌 Guarda pruebas: fotos, documentos, testigos.
Consulta si tu caso aplica.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:27.264Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-078', '78', 'Derecho Administrativo', '¿Te multaron? Esto puedes hacer', 'Si una entidad te impone una multa:
📌 Revisa si el procedimiento fue legal.
📌 Puedes interponer recurso de reposición.
📌 Después, apelación.
📌 Si la multa es injusta, se puede anular.
No pagues sin antes revisar si es legal.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:27.495Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-079', '79', 'Derecho Administrativo', '¿Cómo acceder a información pública?', 'Cualquier persona puede pedir información a entidades públicas:
📄 Presenta derecho de petición.
📄 Especifica qué información necesitas.
📄 Deben responder en 10 días hábiles.
📄 Si no responden, hay mecanismos para reclamar.
Es un derecho fundamental.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:27.730Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-080', '80', 'Derecho Administrativo', '¿Te despidieron de un cargo público?', 'Si eres empleado público y te retiran:
⚖ Revisa si fue por causal legal.
⚖ Tienes derecho al debido proceso.
⚖ Puedes impugnar la decisión.
⚖ Si fue ilegal, puedes pedir reinstalación e indemnización.
No firmes renuncia sin asesoría.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:27.984Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-081', '81', 'Derecho del Consumidor', '¿Compraste algo y salió defectuoso?', 'Si un producto no funciona como prometieron:
🛒 Tienes derecho a la garantía.
🛒 Puede ser cambio, reparación o devolución del dinero.
🛒 Reclama por escrito al vendedor.
🛒 Guarda factura y empaque.
Si no responden, acude a la SIC.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:28.213Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-082', '82', 'Derecho del Consumidor', '¿Te cobraron de más en un servicio?', 'Si detectas cobros indebidos en servicios públicos o privados:
📌 Reclama ante la empresa por escrito.
📌 Pide el desglose del cobro.
📌 Si no corrigen, queja ante la Superintendencia correspondiente.
📌 Guarda facturas y recibos.
No pagues lo que no debes.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:28.463Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-083', '83', 'Derecho del Consumidor', '¿Publicidad engañosa? Puedes reclamar', 'Si un producto o servicio no es como lo anunciaron:
⚠ Es publicidad engañosa.
⚠ Puedes pedir que cumplan lo prometido o devolver el dinero.
⚠ Reclama ante el vendedor.
⚠ Si no responde, denuncia ante la SIC.
Guarda la publicidad como prueba.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:28.697Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-084', '84', 'Derecho del Consumidor', '¿Te vendieron algo por internet y no llegó?', 'Si compraste online y no recibes el producto:
📦 Reclama al vendedor por escrito.
📦 Pide devolución del dinero.
📦 Si pagaste con tarjeta, puedes pedir chargeback.
📦 Si no responden, denuncia ante la SIC.
Guarda comprobantes de pago y comunicación.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:28.931Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-085', '85', 'Derecho del Consumidor', '¿Un banco te cobró comisiones no autorizadas?', 'Si detectas cobros no autorizados en tu cuenta:
💳 Reclama ante el banco por escrito.
💳 Pide la devolución inmediata.
💳 Si no responden, queja ante la Superintendencia Financiera.
💳 Guarda extractos y soportes.
Tienes derecho a que te devuelvan lo cobrado indebidamente.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:29.161Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-086', '86', 'Sucesiones y Herencias', '¿Murió un familiar sin testamento?', 'Si alguien muere sin testamento, sus bienes se reparten así:
👨‍👩‍👧 Hijos y cónyuge/compañero permanente.
👨‍👩‍👧 Si no hay hijos, los padres.
👨‍👩‍👧 Si no hay padres, los hermanos.
El trámite puede ser en notaría si hay acuerdo, o ante juez si no.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:29.449Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-087', '87', 'Sucesiones y Herencias', '¿Qué es el testamento y para qué sirve?', 'El testamento es un documento donde expresas cómo quieres que se repartan tus bienes después de tu muerte.
📝 Puedes designar herederos.
📝 Nombrar albacea.
📝 Reconocer hijos.
📝 Hacer legados.
No es obligatorio, pero evita conflictos.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:29.686Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-088', '88', 'Sucesiones y Herencias', '¿Un heredero no quiere firmar la sucesión?', 'Si un heredero se niega a firmar la sucesión en notaría:
⚖ El trámite debe ir ante un juez.
⚖ Es más largo y costoso.
⚖ El juez puede nombrar un curador para el heredero ausente.
⚖ Al final, se reparte igual.
No dejes el trámite parado por eso.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:29.914Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-089', '89', 'Sucesiones y Herencias', '¿Qué deudas se heredan?', 'Cuando alguien muere, sus deudas no se ''heredan'' directamente.
💰 Se pagan con los bienes de la sucesión.
💰 Los herederos solo responden hasta donde alcance la herencia.
💰 Si la herencia es menor que las deudas, no tienes que pagar de tu bolsillo.
Revisa el inventario antes de aceptar.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:30.169Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-090', '90', 'Sucesiones y Herencias', '¿Cuánto cuesta hacer una sucesión?', 'El costo de una sucesión depende de:
💵 Valor de los bienes (notaría o juez cobra porcentaje).
💵 Honorarios del abogado.
💵 Impuestos si aplican.
💵 Gastos de avalúos y certificados.
En notaría suele ser más rápido y económico si hay acuerdo.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:30.438Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-091', '91', 'Derecho Tributario Básico', '¿Te llegó una liquidación oficial de la DIAN?', 'Si la DIAN te envía una liquidación oficial:
📌 Revisa los cálculos y las cifras.
📌 Tienes plazo para responder (generalmente 2 meses).
📌 Puedes estar de acuerdo o presentar objeción.
📌 Si no respondes, queda en firme.
No dejes vencer el plazo.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:30.689Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-092', '92', 'Derecho Tributario Básico', '¿No declaraste renta y te llegó una sanción?', 'Si no presentaste la declaración de renta cuando debías:
⚠ Te pueden sancionar con multas.
⚠ La sanción depende del tipo de obligación.
⚠ Puedes corregir antes de que te notifiquen.
⚠ Si ya te sancionaron, puedes pagar o discutir.
Revisa si te conviene corregir o esperar.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:30.918Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-093', '93', 'Derecho Tributario Básico', '¿Te están cobrando un impuesto que no debes?', 'Si crees que te están cobrando un impuesto indebidamente:
📌 Revisa la norma que lo establece.
📌 Verifica si aplicas al hecho gravable.
📌 Puedes presentar reclamo ante la entidad.
📌 Si no responden, vía judicial.
No pagues sin revisar si es legal.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:31.147Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-094', '94', 'Derecho Tributario Básico', '¿Qué es la prescripción tributaria?', 'La DIAN tiene un plazo para cobrarte impuestos:
⏳ Generalmente 5 años desde el vencimiento.
⏳ Se puede interrumpir con ciertos actos.
⏳ Después de prescribir, no te pueden cobrar.
Si te cobran algo viejo, revisa si prescribió.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:31.372Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-095', '95', 'Derecho Tributario Básico', '¿Te llegó un mandamiento de pago de la DIAN?', 'Si la DIAN te notifica un mandamiento de pago:
🚨 Es un cobro coactivo.
🚨 Pueden embargar tus bienes.
🚨 Tienes poco tiempo para pagar o discutir.
🚨 Consulta inmediatamente con un abogado tributario.
No ignores este documento.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:31.619Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-096', '96', 'Propiedad Horizontal', '¿No estás de acuerdo con la administración de tu edificio?', 'Si la administración no funciona bien:
📌 Revisa el reglamento de propiedad horizontal.
📌 Puedes convocar asamblea extraordinaria.
📌 Puedes solicitar cambio de administrador.
📌 Si hay irregularidades, denuncia ante la SIC.
Actúa con otros copropietarios.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:31.876Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-097', '97', 'Propiedad Horizontal', '¿Un vecino hace ruido excesivo?', 'Si un vecino perturba la tranquilidad:
📌 Revisa el reglamento interno.
📌 Habla con la administración.
📌 Si persiste, queja formal por escrito.
📌 En casos graves, se puede multar o llevar a policía.
Documenta las molestias con fechas y horas.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:32.109Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-098', '98', 'Propiedad Horizontal', '¿Quieres hacer una remodelación en tu apartamento?', 'Antes de remodelar:
🔨 Revisa el reglamento de propiedad horizontal.
🔨 Algunas obras requieren aprobación de la administración.
🔨 No puedes afectar estructuras comunes.
🔨 Si es fachada o zonas comunes, necesitas permiso.
Consulta antes de empezar.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:32.335Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-099', '99', 'Propiedad Horizontal', '¿La administración te cobró expensas de más?', 'Si detectas cobros indebidos en las expensas:
💰 Revisa el reglamento y los acuerdos de asamblea.
💰 Pide el desglose del cobro.
💰 Si no corresponde, reclama por escrito.
💰 Si no corrigen, puedes acudir a la SIC.
Guarda recibos y comunicaciones.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:32.562Z');
insert into "kits_marketing" ("id", "numero", "categoria", "titulo", "contenido", "cta", "disclaimer", "activo", "created_at") values ('post-100', '100', 'Propiedad Horizontal', '¿Vas a vender tu apartamento? Esto debes saber', 'Al vender un inmueble en propiedad horizontal:
📄 Necesitas certificado de paz y salvo de expensas.
📄 El comprador debe aceptar el reglamento.
📄 Notifica a la administración el cambio de propietario.
📄 Entrega llaves, controles y documentos.
Asegúrate de estar al día con los pagos.', '📲 ¿Tu caso es parecido? Escríbeme por WhatsApp: [TU NÚMERO]', '⚖ Información general, no constituye asesoría legal.', '1', '2026-12-08T16:06:32.795Z');

-- Los términos procesales heredados tienen errores de artículo y de plazo detectados en la auditoría.
-- Quedan INACTIVOS hasta que un abogado los revise uno por uno y los active con verificado = 1.
UPDATE terminos_procesales SET activo = 0, verificado = 0;

-- Sincronizacion de plantillas (revision legal): estado final desde la base
-- Sincronizacion de plantillas generada desde la base
update "plantillas" set "tipo" = 'contrato', "nombre" = 'Contrato de arrendamiento de vivienda urbana', "descripcion" = 'Contrato de arrendamiento para vivienda urbana según la Ley 820 de 2003.', "contenido" = '**CONTRATO DE ARRENDAMIENTO DE VIVIENDA URBANA**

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
**ARRENDATARIO:** ___________________', "activo" = '1', "fuentes_revisadas" = '0' where "id" = '38ea6c78-3572-464c-8201-18fe0a521564';
update "plantillas" set "tipo" = 'tutela', "nombre" = 'Tutela por mínimo vital (pensión)', "descripcion" = 'Acción de tutela para proteger el derecho al mínimo vital cuando una pensión es inferior al salario mínimo o no se ha reconocido.', "contenido" = '**SEÑOR**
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

**JURAMENTO**

Manifiesto bajo la gravedad del juramento que no he presentado otra acción de tutela por los mismos hechos y derechos.

### PROCEDENCIA EXCEPCIONAL DE LA TUTELA

La acción de tutela es, en principio, improcedente para reconocer pensiones, porque existen otros medios de defensa judicial. Sin embargo, es procedente de forma excepcional cuando (i) el beneficiario es sujeto de especial protección constitucional, (ii) los medios ordinarios no son idóneos para proteger el derecho y (iii) existe certeza de un perjuicio irremediable. Acredito ser sujeto de especial protección por [EDAD / DISCAPACIDAD / ESTADO DE SALUD / CONDICIÓN] y que mi mínimo vital está afectado por [DESCRIBIR LA AFECTACIÓN].

Atentamente,

**[NOMBRE_DEL_ACCIONANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**', "activo" = '1', "fuentes_revisadas" = '1' where "id" = '39cccd04-dc85-4a7e-8766-e2c5feb28d24';
update "plantillas" set "tipo" = 'poder', "nombre" = 'Poder especial para actuaciones judiciales', "descripcion" = 'Poder especial para que un abogado represente a su cliente en un proceso judicial determinado.', "contenido" = '**PODER ESPECIAL**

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
C.C. No. **[NÚMERO_DE_CÉDULA]**', "activo" = '1', "fuentes_revisadas" = '1' where "id" = '4ecc267a-47f5-490c-a582-88191f16383b';
update "plantillas" set "tipo" = 'liquidacion', "nombre" = 'Liquidación de prestaciones sociales', "descripcion" = 'Liquidación completa de prestaciones sociales al terminar un contrato de trabajo.', "contenido" = '**LIQUIDACIÓN DE PRESTACIONES SOCIALES**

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
**TRABAJADOR:** ___________________', "activo" = '1', "fuentes_revisadas" = '0' where "id" = '55e7b320-9509-4095-a2af-0139f24ac9be';
update "plantillas" set "tipo" = 'derecho_peticion', "nombre" = 'Derecho de petición general', "descripcion" = 'Derecho de petición genérico para solicitar información o actuación a cualquier autoridad pública o privada.', "contenido" = '**[NOMBRE_DE_LA_ENTIDAD]**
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
Email: **[EMAIL]**', "activo" = '1', "fuentes_revisadas" = '1' where "id" = '5bd3a52f-2d58-4f0a-aed0-5404f509e20b';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de restitución de inmueble arrendado', "descripcion" = 'Demanda para recuperar la posesión de un inmueble arrendado cuando el arrendatario no lo devuelve al terminar el contrato.', "contenido" = '**SEÑOR**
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
C.C. No. **[NÚMERO_DE_CÉDULA]**', "activo" = '1', "fuentes_revisadas" = '0' where "id" = '646c9dd1-c9b0-427f-938d-7c9978803718';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de pertenencia (prescripción adquisitiva)', "descripcion" = 'Demanda para adquirir el dominio de un inmueble por prescripción adquisitiva extraordinaria (10 años de posesión).', "contenido" = '**SEÑOR**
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
Teléfono: **[TELÉFONO]**', "activo" = '1', "fuentes_revisadas" = '0' where "id" = '8e98cc20-4de5-4e3e-9c98-1891a7f37f9e';
update "plantillas" set "tipo" = 'conciliacion', "nombre" = 'Solicitud de conciliación prejudicial', "descripcion" = 'Solicitud de conciliación prejudicial como requisito de procedibilidad antes de iniciar un proceso judicial.', "contenido" = '**SEÑORES**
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
Teléfono: **[TELÉFONO]**', "activo" = '1', "fuentes_revisadas" = '0' where "id" = '8f5cc06c-c3f0-411c-9dec-a0f44f91d62f';
update "plantillas" set "tipo" = 'recurso', "nombre" = 'Recurso de apelación', "descripcion" = 'Recurso de apelación contra sentencias de primera instancia para que el superior jerárquico revise la decisión.', "contenido" = '**SEÑOR**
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
C.C. No. **[NÚMERO_DE_CÉDULA]**', "activo" = '1', "fuentes_revisadas" = '1' where "id" = '95840f35-330f-40ad-bb19-42e6c80dbb08';
update "plantillas" set "tipo" = 'contrato', "nombre" = 'Contrato de prestación de servicios', "descripcion" = 'Contrato de prestación de servicios profesionales sin subordinación laboral.', "contenido" = '**CONTRATO DE PRESTACIÓN DE SERVICIOS**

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
**CONTRATISTA:** ___________________', "activo" = '1', "fuentes_revisadas" = '0' where "id" = '9f1fc05f-f783-474b-8e7f-d13a63876636';
update "plantillas" set "tipo" = 'recurso', "nombre" = 'Recurso de reposición', "descripcion" = 'Recurso de reposición contra autos que no son apelables, para que el mismo juez revoque o modifique su decisión.', "contenido" = '**SEÑOR**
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
C.C. No. **[NÚMERO_DE_CÉDULA]**', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'a92ce40e-4d13-4207-bb8d-f23b2ebe4cd2';
update "plantillas" set "tipo" = 'derecho_peticion', "nombre" = 'Derecho de Petición - Solicitud de información', "descripcion" = 'Para solicitar información específica a una entidad pública', "contenido" = '**[CIUDAD], [FECHA]**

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

## TÉRMINO LEGAL

Conforme al artículo 14 de la Ley 1755 de 2015, la entidad debe responder dentro de los **diez (10) días** siguientes a la recepción de esta petición.

## NOTIFICACIONES

- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'adm-001';
update "plantillas" set "tipo" = 'derecho_peticion', "nombre" = 'Derecho de Petición - Solicitud de copias de documentos', "descripcion" = 'Para solicitar copias de documentos en poder de una entidad pública', "contenido" = '**[CIUDAD], [FECHA]**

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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'adm-002';
update "plantillas" set "tipo" = 'recurso', "nombre" = 'Recurso de Apelación', "descripcion" = 'Recurso de apelación contra providencias de primera instancia', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'adm-003';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Acción de Nulidad y Restablecimiento del Derecho', "descripcion" = 'Contra actos administrativos que vulneran derechos particulares', "contenido" = '**SEÑOR**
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
T.P. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'adm-004';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Acción de Reparación Directa', "descripcion" = 'Para obtener reparación por daños causados por la administración pública', "contenido" = '**SEÑOR**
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
T.P. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'adm-005';
update "plantillas" set "tipo" = 'derecho_peticion', "nombre" = 'Queja ante Procuraduría General de la Nación', "descripcion" = 'Para presentar queja disciplinaria contra un servidor público', "contenido" = '**[CIUDAD], [FECHA]**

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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'adm-006';
update "plantillas" set "tipo" = 'derecho_peticion', "nombre" = 'Derecho de petición de documentos', "descripcion" = 'Derecho de petición específico para solicitar copias de documentos a una entidad pública.', "contenido" = '**[NOMBRE_DE_LA_ENTIDAD]**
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

Agradezco dar respuesta dentro del término de **diez (10) días siguientes** a la recepción, según el numeral 1 del artículo 14 de la Ley 1755 de 2015.

Atentamente,

**[NOMBRE_DEL_PETICIONARIO]**
C.C. No. **[NÚMERO_DE_CÉDULA]**
Email: **[EMAIL]**', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'b8bb1e81-1a77-433c-abf7-32f3ad046a00';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda ejecutiva (título valor)', "descripcion" = 'Demanda ejecutiva para cobrar una obligación documentada en un título valor (pagaré, letra de cambio, cheque).', "contenido" = '**SEÑOR**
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
C.C. No. **[NÚMERO_DE_CÉDULA]**', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'bc75ed54-2c63-4bf5-99bb-640f98fb7020';
update "plantillas" set "tipo" = 'tutela', "nombre" = 'Tutela por derecho a la salud', "descripcion" = 'Acción de tutela para proteger el derecho fundamental a la salud cuando una EPS o IPS niega o demora servicios médicos.', "contenido" = '**SEÑOR**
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
Email: **[EMAIL]**', "activo" = '0', "fuentes_revisadas" = '0' where "id" = 'be3ba296-f294-46fc-9cea-64a16ee28cb1';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda ejecutiva', "descripcion" = 'Para cobrar obligaciones claras, expresas y exigibles documentadas en título ejecutivo', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'civ-001';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de restitución de inmueble arrendado', "descripcion" = 'Para recuperar un inmueble arrendado cuando el arrendatario no lo entrega', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'civ-002';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de divorcio', "descripcion" = 'Para solicitar el divorcio ante juez civil de familia', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'civ-003';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de alimentos', "descripcion" = 'Para fijar cuota alimentaria a favor de hijos o parientes', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'civ-004';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de sucesión intestada', "descripcion" = 'Para iniciar la sucesión de una persona que murió sin testamento', "contenido" = '**SEÑOR**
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

**[NOMBRES DE LOS HEREDEROS]**', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'civ-005';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de pertenencia', "descripcion" = 'Para adquirir la propiedad de un inmueble por prescripción adquisitiva', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'civ-006';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda ejecutiva comercial', "descripcion" = 'Para cobrar títulos valores comerciales (pagarés, letras, cheques)', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'com-001';
update "plantillas" set "tipo" = 'poder', "nombre" = 'Poder para proceso comercial', "descripcion" = 'Poder para apoderar abogado en proceso comercial', "contenido" = '**PODER ESPECIAL - PROCESO COMERCIAL**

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
T.P. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'com-002';
update "plantillas" set "tipo" = 'derecho_peticion', "nombre" = 'Carta de cobro prejurídica', "descripcion" = 'Último requerimiento de pago antes de iniciar proceso judicial', "contenido" = '**[CIUDAD], [FECHA]**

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
Tel: [TELÉFONO]', "activo" = '0', "fuentes_revisadas" = '0' where "id" = 'com-003';
update "plantillas" set "tipo" = 'tutela', "nombre" = 'Tutela contra EPS por negación de servicios de salud', "descripcion" = 'Acción de tutela cuando una EPS niega, demora o suspende servicios médicos, medicamentos o tratamientos', "contenido" = '**SEÑOR**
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

**JURAMENTO**

Manifiesto bajo la gravedad del juramento que no he presentado otra acción de tutela por los mismos hechos y derechos.

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'const-001';
update "plantillas" set "tipo" = 'tutela', "nombre" = 'Tutela por violación al derecho de petición', "descripcion" = 'Cuando una entidad pública no responde un derecho de petición dentro de los términos legales', "contenido" = '**SEÑOR**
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
- Sentencia C-951 de 2014 (revisión de constitucionalidad de la Ley 1755 de 2015)

## ANEXOS

1. Copia de cédula
2. Copia del derecho de petición radicado
3. Comprobante de radicación
4. [Otros documentos]

**JURAMENTO**

Manifiesto bajo la gravedad del juramento que no he presentado otra acción de tutela por los mismos hechos y derechos.

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'const-002';
update "plantillas" set "tipo" = 'tutela', "nombre" = 'Tutela por derecho a la educación', "descripcion" = 'Cuando se vulnera el derecho a la educación, especialmente en casos de FOMAG o universidades públicas', "contenido" = '**SEÑOR**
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

## ANEXOS

1. Copia de cédula
2. Certificados laborales/académicos
3. [Documentos soporte]

**JURAMENTO**

Manifiesto bajo la gravedad del juramento que no he presentado otra acción de tutela por los mismos hechos y derechos.

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'const-003';
update "plantillas" set "tipo" = 'tutela', "nombre" = 'Tutela por derechos de los niños, niñas y adolescentes', "descripcion" = 'Protección de derechos fundamentales de menores: salud, educación, alimentación, protección', "contenido" = '**SEÑOR**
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
- Sentencia T-402 de 1992 (derechos del niño)

## ANEXOS

1. Registro civil de nacimiento del menor
2. Documentos médicos/escolares
3. [Documentos soporte]

**JURAMENTO**

Manifiesto bajo la gravedad del juramento que no he presentado otra acción de tutela por los mismos hechos y derechos.

Atentamente,

**[NOMBRE DEL REPRESENTANTE]**
C.C. No. [NÚMERO]
En calidad de representante legal del menor [NOMBRE DEL MENOR]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'const-004';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Acción de Cumplimiento', "descripcion" = 'Para exigir el cumplimiento de una ley o acto administrativo por parte de una autoridad', "contenido" = '**SEÑOR**
**JUEZ ADMINISTRATIVO DEL CIRCUITO DE [CIUDAD DEL ACCIONANTE]**
**E. S. D.**

**Referencia:** Acción de Cumplimiento
**Accionante:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Autoridad demandada:** [NOMBRE DE LA AUTORIDAD]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, en ejercicio de la Acción de Cumplimiento consagrada en el artículo 87 de la Constitución Política y regulada por la Ley 393 de 1997, acudo ante su despacho para solicitar se ordene el cumplimiento de [LEY/ACTO ADMINISTRATIVO], con base en los siguientes:

## HECHOS

1. Existe la norma [NORMA] que establece la obligación de [DESCRIPCIÓN DE LA OBLIGACIÓN].

2. La autoridad [NOMBRE] tiene el deber legal de cumplir dicha norma.

3. El [FECHA] solicité por escrito a la autoridad el cumplimiento de la norma (ANEXO 3). A la fecha no lo ha cumplido.

## PRETENSIONES

**PRIMERA:** Ordenar a [AUTORIDAD] el cumplimiento de [NORMA] en el término que su despacho señale.

**SEGUNDA:** Declarar el incumplimiento de la norma por parte de la autoridad.

## FUNDAMENTOS DE DERECHO

- Artículo 87 de la Constitución Política
- Ley 393 de 1997

## ANEXOS

1. Copia de la norma cuyo cumplimiento se solicita
2. Evidencia del incumplimiento
3. Constancia de la petición de renuencia con su radicación
4. Copia de cédula

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'const-005';
update "plantillas" set "tipo" = 'poder', "nombre" = 'Poder especial para proceso específico', "descripcion" = 'Poder especial para representar a un cliente en un proceso judicial específico.', "contenido" = '**PODER ESPECIAL**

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
C.C. No. **[NÚMERO_DE_CÉDULA]**', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'd3fc2e5f-aa5f-4787-80b2-77b4f325711e';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda Ordinaria Laboral', "descripcion" = 'Plantilla para demanda ordinaria en proceso laboral', "contenido" = '**SEÑOR**
**JUEZ [NÚMERO] LABORAL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda Ordinaria Laboral
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE EMPLEADOR/EMPRESA]
**Radicado:** [NÚMERO DE RADICADO]

**[NOMBRE COMPLETO DEL DEMANDANTE]**, mayor de edad, identificado con la cédula de ciudadanía No. **[NÚMERO]** expedida en [LUGAR], actuando en nombre propio y asistido por el apoderado judicial [NOMBRE APODERADO], identificado con la T.P. No. [NÚMERO] del C.S. de la Judicatura, por medio del presente escrito acudo ante su despacho para presentar **DEMANDA ORDINARIA LABORAL** en contra de **[NOMBRE DEL DEMANDADO]**, con el fin de que se condene al pago de las prestaciones sociales y salarios adeudados, con base en los siguientes:

## HECHOS

1. El demandante prestó sus servicios personales para el demandado desde el [FECHA INICIO] hasta el [FECHA FIN], desempeñando el cargo de [CARGO].

2. Durante la vigencia del contrato de trabajo, el demandante devengó un salario mensual de [SALARIO], el cual fue pagado de manera [regular/irregular].

3. El demandado dio por terminado el contrato de trabajo el [FECHA], sin justa causa y sin el pago de las prestaciones sociales correspondientes.

4. A la fecha de presentación de esta demanda, el demandado adeuda al demandante los siguientes conceptos:
   - Cesantías: $[MONTO]
   - Intereses de cesantías: $[MONTO]
   - Prima de servicios: $[MONTO]
   - Vacaciones: $[MONTO]
   - Salarios pendientes: $[MONTO]

## PRETENSIONES

Con base en los hechos expuestos, solicito al Señor Juez:

**PRIMERA:** Declarar que existió un contrato de trabajo entre el demandante y el demandado desde el [FECHA INICIO] hasta el [FECHA FIN].

**SEGUNDA:** Condenar al demandado al pago de las prestaciones sociales adeudadas, así:
- Cesantías: $[MONTO]
- Intereses de cesantías: $[MONTO]
- Prima de servicios: $[MONTO]
- Vacaciones: $[MONTO]
- Salarios pendientes: $[MONTO]
- **TOTAL: $[TOTAL]**

**TERCERA:** Condenar al demandado al pago de intereses moratorios sobre las sumas adeudadas, conforme al artículo 65 del Código Sustantivo del Trabajo.

**CUARTA:** Condenar al demandado al pago de las costas del proceso.

## FUNDAMENTOS DE DERECHO

- Artículos 22, 23, 24 del Código Sustantivo del Trabajo
- Artículos 99, 100, 101, 102 del Código Sustantivo del Trabajo
- Artículo 65 del Código Sustantivo del Trabajo (sanción moratoria)
- Artículo 28 del Código Procesal del Trabajo

## PRUEBAS

Solicito se decreten y practiquen las siguientes pruebas:
1. **Documentales:** Contrato de trabajo, certificados de existencia y representación, extractos bancarios.
2. **Testimoniales:** Declaración de [NOMBRES DE TESTIGOS].
3. **Periciales:** Peritaje contable si fuere necesario.

## ANEXOS

1. Copia de la cédula de ciudadanía del demandante
2. Copia del contrato de trabajo
3. Certificados de existencia y representación del demandado
4. [Otros documentos]

## CUANTÍA

La cuantía de la presente demanda es de **$[TOTAL]**, por lo cual es competente este despacho.

## NOTIFICACIONES

Recibiré notificaciones en:
- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

El demandado será notificado en:
- **Dirección:** [DIRECCIÓN DEL DEMANDADO]

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]

**[NOMBRE DEL APODERADO]**
T.P. No. [NÚMERO] del C.S. de la Judicatura', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'demanda-001';
update "plantillas" set "tipo" = 'tutela', "nombre" = 'Tutela por derecho a la educación', "descripcion" = 'Acción de tutela para proteger el derecho fundamental a la educación cuando una institución educativa niega el servicio o impone barreras de acceso.', "contenido" = '**SEÑOR**
**JUEZ CONSTITUCIONAL DE TURNO**
**[CIUDAD]**

**Referencia:** Acción de Tutela
**Derecho vulnerado:** Educación (Art. 67 C.P.)
**Accionante:** [NOMBRE_DEL_ACCIONANTE]
**Accionado:** [NOMBRE_DE_LA_INSTITUCIÓN_EDUCATIVA]

Yo, **[NOMBRE_DEL_ACCIONANTE]**, identificado con cédula de ciudadanía No. **[NÚMERO_DE_CÉDULA]**, interpongo **ACCIÓN DE TUTELA** contra **[NOMBRE_DE_LA_INSTITUCIÓN_EDUCATIVA]**, para proteger mi derecho fundamental a la **EDUCACIÓN**.

### HECHOS

1. Me encuentro matriculado en **[NOMBRE_DE_LA_INSTITUCIÓN]** desde **[AÑO]**.
2. La institución ha **[NEGADO_LA_MATRÍCULA/IMPUESTO_BARRERAS/COBRADO_PENSIONES_EXCESIVAS]**.
3. Esta situación vulnera mi derecho a la educación y mi proyecto de vida.

### FUNDAMENTOS DE DERECHO

- **Artículo 67 de la Constitución Política**: Derecho a la educación.
- **Ley 115 de 1994**: Ley General de Educación.
- **Sentencia T-302 de 2012**: Prohibición de negar servicio por falta de pago.

### PRETENSIÓN

Solicito se ordene a **[NOMBRE_DE_LA_INSTITUCIÓN_EDUCATIVA]** que en el término de **48 horas** proceda a **[MATRICULAR/PERMITIR_EL_ACCESO/RESTABLECER_EL_DERECHO]**.

Atentamente,

**[NOMBRE_DEL_ACCIONANTE]**
C.C. No. **[NÚMERO_DE_CÉDULA]**', "activo" = '0', "fuentes_revisadas" = '0' where "id" = 'f463d06c-636c-4701-8884-e9b5c9c42e1c';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de divorcio de mutuo acuerdo', "descripcion" = 'Cuando ambos cónyuges están de acuerdo con el divorcio', "contenido" = '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de divorcio de mutuo acuerdo
**Demandantes:** [NOMBRE CÓNYUGE 1] y [NOMBRE CÓNYUGE 2]

Los suscritos, **[NOMBRE CÓNYUGE 1]** y **[NOMBRE CÓNYUGE 2]**, identificados con las cédulas de ciudadanía No. [NÚMEROS], presentamos **DEMANDA DE DIVORCIO DE MUTUO ACUERDO**:

## HECHOS

1. Contrajimos matrimonio el [FECHA].
2. De este matrimonio [hay/no hay] hijos [menores/mayores].
3. Estamos de mutuo acuerdo en solicitar el divorcio.

## ACUERDO

1. **Custodia:** [DESCRIBIR]
2. **Cuota alimentaria:** [MONTO]
3. **Régimen de visitas:** [DESCRIBIR]
4. **Sociedad conyugal:** [Liquidada/por liquidar]

## PRETENSIONES

Decretar el divorcio de mutuo acuerdo y aprobar el acuerdo presentado.

## FUNDAMENTOS

- Artículo 154, numeral 9, del Código Civil, modificado por el artículo 6 de la Ley 25 de 1992

Atentamente,

**[NOMBRE CÓNYUGE 1]** - C.C. No. [NÚMERO]
**[NOMBRE CÓNYUGE 2]** - C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'fam-001';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de custodia y cuidado personal', "descripcion" = 'Para obtener la custodia de un menor', "contenido" = '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de custodia y cuidado personal
**Demandante:** [NOMBRE COMPLETO]
**Menor:** [NOMBRE DEL MENOR]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, en calidad de [padre/madre] del menor [NOMBRE DEL MENOR], presento **DEMANDA DE CUSTODIA Y CUIDADO PERSONAL**:

## HECHOS

1. Soy [padre/madre] del menor [NOMBRE], nacido el [FECHA].
2. [DESCRIBIR LA SITUACIÓN ACTUAL Y POR QUÉ SE SOLICITA LA CUSTODIA]

## PRETENSIONES

**PRIMERA:** Fijar la custodia y cuidado personal del menor a mi favor.

**SEGUNDA:** Fijar régimen de visitas para el otro progenitor.

**TERCERA:** Fijar cuota alimentaria.

## FUNDAMENTOS

- Artículo 44 de la Constitución Política
- Ley 1098 de 2006 (Código de Infancia y Adolescencia)
- Principio del interés superior del menor

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'fam-002';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de cuota alimentaria', "descripcion" = 'Para fijar cuota alimentaria a favor de hijos', "contenido" = '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de cuota alimentaria
**Demandante:** [NOMBRE DEL MENOR], representado por [NOMBRE DEL REPRESENTANTE]
**Demandado:** [NOMBRE DEL ALIMENTANTE]

En representación del menor [NOMBRE], presento **DEMANDA DE CUOTA ALIMENTARIA**:

## HECHOS

1. El menor es hijo del demandado.
2. El demandado no ha cumplido con su obligación alimentaria.
3. Las necesidades del menor incluyen: alimentación, salud, educación, vivienda.

## PRETENSIONES

Fijar cuota alimentaria de $[MONTO] mensual.

## FUNDAMENTOS

- Artículo 44 de la Constitución Política
- Código Civil (arts. 411 y ss.)

Atentamente,

**[NOMBRE DEL REPRESENTANTE]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'fam-003';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de filiación', "descripcion" = 'Para que se declare judicialmente la paternidad/maternidad', "contenido" = '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda de filiación
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DEL PRESUNTO PADRE/MADRE]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento **DEMANDA DE FILIACIÓN**:

## HECHOS

1. [DESCRIBIR LOS HECHOS QUE SUSTENTAN LA FILIACIÓN]

## PRETENSIONES

**PRIMERA:** Declarar la filiación.

**SEGUNDA:** Ordenar prueba de ADN.

**TERCERA:** Fijar cuota alimentaria retroactiva.

## FUNDAMENTOS

- Artículo 42 de la Constitución Política
- Ley 721 de 2001

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'fam-004';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda de sucesión intestada familiar', "descripcion" = 'Sucesión de un causante con herederos familiares', "contenido" = '**SEÑOR**
**JUEZ DE FAMILIA DE [CIUDAD]**
**E. S. D.**

**Referencia:** Sucesión intestada
**Causante:** [NOMBRE DEL DIFUNTO]

Los herederos del señor(a) [NOMBRE DEL CAUSANTE], fallecido(a) el [FECHA], presentamos **DEMANDA DE SUCESIÓN INTESTADA**:

## HECHOS

1. El causante falleció el [FECHA] sin testamento.
2. Los herederos somos: [LISTAR].
3. Los bienes son: [LISTAR].

## PRETENSIONES

Abrir la sucesión, declarar herederos y adjudicar bienes.

Atentamente,

**[NOMBRES DE LOS HEREDEROS]**', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'fam-005';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda por despido sin justa causa', "descripcion" = 'Cuando el empleador termina el contrato sin justa causa y no paga indemnización', "contenido" = '**SEÑOR**
**JUEZ [NÚMERO] LABORAL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda por despido sin justa causa
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DEL EMPLEADOR/EMPRESA]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento demanda ordinaria laboral contra [EMPLEADOR] por despido sin justa causa, con base en los siguientes:

## HECHOS

1. Presté servicios para el demandado desde [FECHA INICIO] hasta [FECHA FIN], desempeñando el cargo de [CARGO].

2. Devengaba un salario mensual de $[SALARIO].

3. El demandado dio por terminado el contrato el [FECHA], sin justa causa y sin el pago de la indemnización correspondiente.

## PRETENSIONES

**PRIMERA:** Declarar la existencia del contrato de trabajo.

**SEGUNDA:** Condenar al pago de:
- Indemnización por despido sin justa causa (art. 64 CST)
- Cesantías e intereses
- Prima de servicios
- Vacaciones
- Salarios pendientes

**TOTAL APROXIMADO:** $[MONTO]

## FUNDAMENTOS DE DERECHO

- Artículos 22, 23, 24 del CST
- Artículos 64, 65 del CST (indemnización y sanción moratoria)
- Artículos 99, 100, 101, 102 del CST

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'lab-002';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda por acoso laboral', "descripcion" = 'Cuando el trabajador sufre acoso laboral conforme a la Ley 1010 de 2006', "contenido" = '**SEÑOR**
**JUEZ LABORAL DEL CIRCUITO DE [CIUDAD]**
**E. S. D.**

**Referencia:** Demanda por acoso laboral (Ley 1010 de 2006)
**Demandante:** [NOMBRE COMPLETO]
**Demandado:** [NOMBRE DEL ACOSADOR] y [NOMBRE DE LA EMPRESA]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, presento demanda por acoso laboral contra [ACOSADOR] y [EMPRESA], con base en los siguientes:

## HECHOS

1. Desde [FECHA] he sido víctima de conductas de acoso laboral por parte de [NOMBRE DEL ACOSADOR].

2. Las conductas incluyen: [DESCRIBIR: maltrato verbal, aislamiento, sobrecarga de trabajo, etc.]

3. Estas conductas han afectado mi salud física y mental, según certificados médicos adjuntos.

4. Agoté el procedimiento de conciliación ante el Comité de Convivencia Laboral el [FECHA], sin resultado positivo.

## PRETENSIONES

**PRIMERA:** Declarar la existencia de acoso laboral.

**SEGUNDA:** Condenar al acosador y a la empresa al pago de perjuicios materiales y morales.

**TERCERA:** Ordenar medidas de protección.

## FUNDAMENTOS DE DERECHO

- Ley 1010 de 2006 (acoso laboral)
- Decreto 1353 de 2013
- Artículos 1, 2, 3 de la Ley 1010 de 2006

Atentamente,

**[NOMBRE DEL DEMANDANTE]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'lab-003';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Demanda por accidente de trabajo o enfermedad laboral', "descripcion" = 'Para obtener reconocimiento de prestaciones por accidente de trabajo o enfermedad laboral', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'lab-004';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Liquidación de prestaciones sociales', "descripcion" = 'Para el reconocimiento y pago de prestaciones sociales no pagadas', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'lab-005';
update "plantillas" set "tipo" = 'poder', "nombre" = 'Poder para proceso laboral', "descripcion" = 'Poder especial para apoderar abogado en proceso laboral', "contenido" = '**PODER ESPECIAL - PROCESO LABORAL**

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
T.P. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'lab-006';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Denuncia penal', "descripcion" = 'Para poner en conocimiento de la Fiscalía un hecho que puede ser constitutivo de delito', "contenido" = '**SEÑORES**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'pen-001';
update "plantillas" set "tipo" = 'poder', "nombre" = 'Poder para proceso penal (víctima)', "descripcion" = 'Poder para apoderar abogado en calidad de víctima en proceso penal', "contenido" = '**PODER ESPECIAL - PROCESO PENAL (VÍCTIMA)**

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
T.P. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'pen-002';
update "plantillas" set "tipo" = 'recurso', "nombre" = 'Recurso de apelación en proceso penal', "descripcion" = 'Recurso de apelación contra decisiones en proceso penal', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'pen-003';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Querella penal', "descripcion" = 'Para delitos querellables (injuria, calumnia, violencia intrafamiliar, etc.)', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'pen-004';
update "plantillas" set "tipo" = 'derecho_peticion', "nombre" = 'Derecho de Petición General', "descripcion" = 'Plantilla para derecho de petición conforme al artículo 23 de la Constitución', "contenido" = '**[CIUDAD], [FECHA]**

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
Correo: [EMAIL]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'peticion-001';
update "plantillas" set "tipo" = 'poder', "nombre" = 'Poder Especial para Apoderado Judicial', "descripcion" = 'Plantilla de poder especial para apoderar abogado en un proceso judicial', "contenido" = '**PODER ESPECIAL**

Yo, **[NOMBRE COMPLETO DEL PODERDANTE]**, mayor de edad, identificado con la cédula de ciudadanía No. **[NÚMERO]** expedida en [LUGAR], en mi calidad de [CALIDAD: accionante/demandante/apoderado], por medio del presente documento confiero **PODER ESPECIAL** al abogado **[NOMBRE DEL APODERADO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]** y portador de la Tarjeta Profesional No. **[NÚMERO]** del Consejo Superior de la Judicatura, para que en mi nombre y representación actúe en el proceso de la referencia.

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
10. **Revocar** la sustitución que hubiere hecho.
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
T.P. No. [NÚMERO] del C.S. de la Judicatura', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'poder-001';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Memorial de alegatos de conclusión', "descripcion" = 'Escrito para presentar argumentos finales antes de la sentencia', "contenido" = '**SEÑOR**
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
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'proc-002';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Solicitud de pruebas', "descripcion" = 'Para solicitar al juez que decrete pruebas en el proceso', "contenido" = '**SEÑOR**
**[JUEZ O MAGISTRADO]**
**[DESPACHO]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Solicitud de pruebas
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito respetuosamente se decreten las siguientes pruebas:

## PRUEBAS SOLICITADAS

1. **Documental:** [DESCRIBIR DOCUMENTO]
2. **Testimonial:** Declaración de [NOMBRE], identificado con c.c. No. [NÚMERO], quien reside en [DIRECCIÓN].
3. **Pericial:** [DESCRIBIR PERITAJE]
4. **Inspección judicial:** [DESCRIBIR]

## FUNDAMENTOS

- [Normas probatorias aplicables según el código de procedimiento]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'proc-003';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Solicitud de copias y certificaciones', "descripcion" = 'Para solicitar copias de actuaciones o certificaciones al juzgado', "contenido" = '**SEÑOR**
**[JUEZ O SECRETARIO]**
**[DESPACHO]**
**[CIUDAD]**

**Referencia:** Solicitud de copias
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito respetuosamente se me expidan copias [simples/auténticas] de:

## DOCUMENTOS SOLICITADOS

1. [Describir documento 1]
2. [Describir documento 2]

## FINALIDAD

[DESCRIBIR LA FINALIDAD]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'proc-004';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Conciliación extrajudicial', "descripcion" = 'Solicitud de conciliación extrajudicial en centro de conciliación', "contenido" = '**SOLICITUD DE CONCILIACIÓN EXTRAJUDICIAL**

**Señores:**
**[NOMBRE DEL CENTRO DE CONCILIACIÓN]**
**[CIUDAD]**

**Solicitante:** [NOMBRE COMPLETO], c.c. No. [NÚMERO]
**Convocado:** [NOMBRE DE LA CONTRAPARTE]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito se cite a conciliación extrajudicial a [NOMBRE DE LA CONTRAPARTE], con el fin de llegar a un acuerdo sobre:

## PRETENSIÓN

[DESCRIBIR LA PRETENSIÓN DE MANERA CLARA]

## HECHOS

1. [Hecho 1]
2. [Hecho 2]
3. [Hecho 3]

## FUNDAMENTOS

- Ley 640 de 2001
- Ley 23 de 1991

## NOTIFICACIONES

- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Email:** [EMAIL]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'proc-005';
update "plantillas" set "tipo" = 'demanda', "nombre" = 'Memorial de traslado', "descripcion" = 'Para solicitar el traslado de un proceso a otro despacho', "contenido" = '**SEÑOR**
**[JUEZ ACTUAL]**
**[DESPACHO ACTUAL]**
**[CIUDAD]**

**Referencia:** Solicitud de traslado
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, solicito respetuosamente el traslado del proceso de la referencia al [JUZGADO/DESPACHO DESTINO], con base en los siguientes:

## MOTIVOS

1. [DESCRIBIR LOS MOTIVOS DEL TRASLADO: competencia, conexidad, etc.]

## FUNDAMENTOS

- [Normas de competencia aplicables]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '0' where "id" = 'proc-006';
update "plantillas" set "tipo" = 'recurso', "nombre" = 'Recurso de Queja', "descripcion" = 'Cuando se niega el recurso de apelación', "contenido" = '**SEÑOR**
**[JUEZ SUPERIOR]**
**[CIUDAD]**

**Referencia:** Recurso de Queja
**Radicado:** [NÚMERO]

**[NOMBRE COMPLETO]**, interpongo **RECURSO DE QUEJA** porque el juez inferior negó el recurso de apelación interpuesto contra [AUTO/SENTENCIA] de [FECHA].

## MOTIVOS

1. El recurso de apelación fue interpuesto en tiempo y forma.
2. El juez inferior lo negó indebidamente.

## FUNDAMENTOS DE DERECHO

- Artículo 352 del Código General del Proceso

## PRETENSIONES

**PRIMERA:** Conceder el recurso de apelación.
**SEGUNDA:** Elevar el expediente al superior.

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'proc-007';
update "plantillas" set "tipo" = 'recurso', "nombre" = 'Recurso de Reposición', "descripcion" = 'Plantilla para recurso de reposición contra providencias judiciales', "contenido" = '**SEÑOR**
**[JUEZ O MAGISTRADO]**
**[DESPACHO JUDICIAL]**
**[CIUDAD]**
**E. S. D.**

**Referencia:** Recurso de Reposición
**Radicado:** [NÚMERO DE RADICADO]
**Recurre:** [NOMBRE COMPLETO]

**[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]**, actuando en calidad de [CALIDAD PROCESAL] dentro del proceso de la referencia, por medio del presente escrito y dentro del término legal establecido, interpongo **RECURSO DE REPOSICIÓN** contra el [AUTO/AUTO DE FECHA] proferido por su despacho el [FECHA DEL AUTO], con el fin de que sea revocado y se tome la decisión que solicito, con base en los siguientes:

## MOTIVOS DE INCONFORMIDAD

Considero que el auto recurrido debe ser revocado por las siguientes razones:

**PRIMERA:** [Exponer la primera razón de inconformidad con argumentos de hecho y de derecho]

**SEGUNDA:** [Exponer la segunda razón]

**TERCERA:** [Exponer la tercera razón]

## PRETENSIONES DEL RECURSO

Con base en lo expuesto, solicito al Señor [JUEZ/MAGISTRADO]:

**PRIMERA:** Tener por interpuesto en tiempo y forma el presente recurso de reposición.

**SEGUNDA:** Revocar el auto de [FECHA] proferido dentro del proceso de la referencia.

**TERCERA:** En su lugar, adoptar la siguiente decisión: [DESCRIBIR LA DECISIÓN SOLICITADA].

**CUARTA:** Decretar las pruebas que considere pertinentes para resolver el recurso.

## FUNDAMENTOS DE DERECHO

- Artículo 31 de la Constitución Política (doble instancia)
- Artículo 318 del Código General del Proceso
- [Normas específicas aplicables al caso]

## PRUEBAS

Solicito se tengan en cuenta las siguientes pruebas:
1. [Prueba 1]
2. [Prueba 2]

## ANEXOS

1. [Documentos soporte]

## NOTIFICACIONES

Recibiré notificaciones en:
- **Dirección:** [DIRECCIÓN]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO]
[T.P. No. si es apoderado]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'recurso-001';
update "plantillas" set "tipo" = 'tutela', "nombre" = 'Acción de Tutela Estándar', "descripcion" = 'Plantilla base para acción de tutela por vulneración de derechos fundamentales', "contenido" = '**SEÑOR**
**JUEZ CONSTITUCIONAL**
**[CIUDAD]**

**Referencia:** Acción de Tutela
**Accionante:** [NOMBRE COMPLETO], identificado con c.c. No. [NÚMERO]
**Accionado:** [ENTIDAD/PERSONA]

Yo, **[NOMBRE COMPLETO]**, identificado con la cédula de ciudadanía No. **[NÚMERO]** expedida en [LUGAR], en ejercicio del derecho constitucional de acción de tutela consagrado en el artículo 86 de la Constitución Política y regulado por el Decreto 2591 de 1991, acudo ante su despacho para interponer **ACCIÓN DE TUTELA** en contra de **[ACCIONADO]**, con el fin de que se protejan mis derechos fundamentales a **[DERECHO VULNERADO]**, los cuales han sido vulnerados por la entidad accionada, con base en los siguientes:

## HECHOS

1. [Describir hecho 1 con fecha y detalles]
2. [Describir hecho 2]
3. [Describir hecho 3]
4. [Continuar con los hechos relevantes]

## DERECHOS VULNERADOS

Considero que la entidad accionada ha vulnerado mis derechos fundamentales a:
- **[DERECHO 1]** (artículo [NÚMERO] de la Constitución Política)
- **[DERECHO 2]** (artículo [NÚMERO] de la Constitución Política)

## PRETENSIONES

Con base en lo expuesto, solicito al Señor Juez Constitucional:

**PRIMERA:** Ordenar a **[ACCIONADO]** la protección inmediata de mis derechos fundamentales a [DERECHOS].

**SEGUNDA:** Ordenar a **[ACCIONADO]** que en el término de 48 horas proceda a [ACCIÓN ESPECÍFICA].

**TERCERA:** Decretar las pruebas que considere pertinentes.

## FUNDAMENTOS DE DERECHO

Invoco como fundamentos de derecho:
- Artículo 86 de la Constitución Política
- Decreto 2591 de 1991
- [Normas aplicables al caso]

## ANEXOS

1. [Documento 1]
2. [Documento 2]
3. Copia de mi cédula de ciudadanía

## NOTIFICACIONES

Recibiré notificaciones en:
- **Dirección:** [DIRECCIÓN COMPLETA]
- **Teléfono:** [TELÉFONO]
- **Correo electrónico:** [EMAIL]

El accionado será notificado en:
- **Dirección:** [DIRECCIÓN DEL ACCIONADO]

**JURAMENTO**

Manifiesto bajo la gravedad del juramento que no he presentado otra acción de tutela por los mismos hechos y derechos.

Atentamente,

**[NOMBRE COMPLETO]**
C.C. No. [NÚMERO] de [LUGAR]', "activo" = '1', "fuentes_revisadas" = '1' where "id" = 'tutela-001';
