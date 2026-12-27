-- Datos base de IAbogados (actualizados desde la base anterior, diciembre 2026).
-- Glosario, términos procesales, plantillas, prompts y kits de marketing quedan con verificado = 0:
-- deben ser revisados por un abogado antes de presentarlos como confiables.

INSERT INTO planes (id,nombre,descripcion,precio_mensual,max_expedientes,max_llamadas_ia,max_fases_ia,features,activo) VALUES
('free','Free','Para abogados que empiezan',0,3,5,5,'3 expedientes, 5 consultas IA al mes',1),
('pro','Pro','Para abogados independientes',49900,20,100,50,'20 expedientes, 100 consultas IA al mes',1),
('premium','Premium','Para bufetes y equipos',149900,100,500,200,'100 expedientes, 500 consultas IA al mes',1);
