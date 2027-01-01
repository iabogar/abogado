// Pruebas automáticas sin internet: parser de normas, búsqueda, verificador de citas y agente (con IA simulada).
//   npm test
import fs from "fs";
import os from "os";
import path from "path";
import { createClient } from "@libsql/client";
import { htmlATexto } from "../scripts/lib/html";
import { parsearArticulos } from "../scripts/lib/parser-senado";

const dbFile = path.join(os.tmpdir(), `iabogados-test-${Date.now()}.db`);
process.env.TURSO_DATABASE_URL = `file:${dbFile}`;
let fallos = 0;
const ok = (c: boolean, m: string) => { console.log((c ? "✅ " : "❌ ") + m); if (!c) fallos++; };

const HTML = `<p>ARTICULO 64. TERMINACION UNILATERAL DEL CONTRATO SIN JUSTA CAUSA. &lt;Artículo modificado por el artículo 28 de la Ley 789 de 2002. El nuevo texto es el siguiente:&gt; En todo contrato de trabajo va envuelta la condición resolutoria.</p><p>Notas de Vigencia</p><p>- Modificado por la Ley 789 de 2002.</p><p>ARTICULO 5. &lt;Artículo derogado por el artículo 1 de la Ley 50 de 1990&gt;</p><p>ARTÍCULO 488. REGLA GENERAL. Las acciones correspondientes a los derechos regulados en este código prescriben en tres (3) años.</p>`;

async function main() {
  const arts = parsearArticulos(htmlATexto(HTML));
  const HTML23 = `<p>ARTICULO 23. ELEMENTOS ESENCIALES. &lt;Artículo subrogado por el artículo 1o. de la Ley 50 de 1990.&gt;</p><p>1. Para que haya contrato de trabajo se requiere que concurran estos tres elementos esenciales:</p><p>Jurisprudencia Vigencia</p><p>- Numeral 1. declarado EXEQUIBLE por la Corte Constitucional mediante Sentencia C-397-06.</p><p>a. La actividad personal del trabajador;</p><p>b. La continuada subordinación del trabajador respecto del {empleador};</p><p>c. Un salario como retribución del servicio.</p><p>2. Una vez reunidos los tres elementos, se entiende que existe contrato de trabajo.</p><p>Notas de Vigencia</p><p>- Artículo subrogado por el artículo 1 de la Ley 50 de 1990, publicada en el Diario Oficial No. 39.618.</p><p>Legislación Anterior</p><p>Texto original del Código Sustantivo del Trabajo:</p><p>ARTICULO 23. ELEMENTOS ESENCIALES. 1. Texto viejo que no debe aparecer.</p><p>ARTICULO 24. PRESUNCION. Se presume que toda relación de trabajo personal está regida por un contrato de trabajo.</p>`;
  const a23 = parsearArticulos(htmlATexto(HTML23));
  const c23 = a23.find((a) => a.articulo === "23")?.contenido || "";
  ok(c23.includes("c. Un salario") && c23.includes("2. Una vez reunidos"), "parser: no corta el artículo en una nota intermedia");
  ok(!c23.includes("Sentencia C-397") && !c23.includes("Texto viejo") && !c23.includes("Diario Oficial"), "parser: quita notas editoriales y texto anterior");
  ok(c23.includes("respecto del empleador;"), "parser: quita las llaves {empleador}");
  ok(a23.some((a) => a.articulo === "24"), "parser: sigue leyendo el artículo siguiente");
  ok(arts.length === 3, "parser: encuentra 3 artículos (incluido uno derogado sin texto)");
  ok(arts.find((a) => a.articulo === "5")?.vigencia === "derogado", "parser: conserva artículo derogado con su estado");
  ok(arts.find((a) => a.articulo === "64")?.vigencia === "modificado", "parser: detecta artículo modificado");
  ok(!arts.find((a) => a.articulo === "64")?.contenido.includes("Notas de Vigencia"), "parser: separa notas de vigencia del texto");

  const db = createClient({ url: `file:${dbFile}` });
  await db.executeMultiple(fs.readFileSync("db/schema.sql", "utf8"));
  await db.executeMultiple(fs.readFileSync("db/seed.sql", "utf8"));
  for (const a of arts)
    await db.execute({
      sql: `INSERT INTO normas (id,tipo,numero,anio,nombre_norma,alias,articulo,titulo,contenido,materia,vigencia,notas_vigencia,url_fuente) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      args: [`cst-${a.articulo}`, "codigo", "2663", "1950", "Código Sustantivo del Trabajo", "CST", a.articulo, a.titulo, a.contenido, "laboral", a.vigencia, a.notas, "https://ejemplo.oficial/cst"],
    });
  await db.execute(`INSERT INTO sentencias (id,numero,corte,url_fuente) VALUES ('cc-t-760-08','T-760/08','Corte Constitucional','https://www.corteconstitucional.gov.co/relatoria/2008/T-760-08.htm')`);

  const { buscarNormas, normalizarNumeroSentencia } = await import("../src/lib/busqueda-legal");
  const { verificarCitas } = await import("../src/lib/verificador-citas");
  ok((await buscarNormas("prescripción de las acciones laborales"))[0]?.referencia === "Art. 488 CST", "búsqueda: encuentra el art. 488 CST (sin tildes)");
  ok(normalizarNumeroSentencia("T-25 de 2004") === "T-025/04", "normaliza números de sentencia");

  const v = await verificarCitas(
    "Según el artículo 488 del CST y los arts. 64 y 65 del Código Sustantivo del Trabajo y el artículo 14 de la Ley 1755 de 2015. La Sentencia T-760/08 y la SL 54321-2020."
  );
  const estado = (r: string) => v.citas.find((c) => c.referencia === r)?.estado;
  ok(estado("Art. 488 CST") === "verificada", "verificador: art. 488 CST verificado");
  ok(estado("Art. 65 CST") === "no_encontrada", "verificador: art. 65 CST (no cargado) marcado");
  ok(estado("Art. 14 L1755") === "no_encontrada", "verificador: art. 14 Ley 1755 detectado y marcado");
  ok(estado("T-760/08") === "verificada", "verificador: T-760/08 verificada");
  ok(estado("SL54321-2020") === "no_encontrada", "verificador: sentencia inventada marcada");

  // Regla de vigencia para certificar plantillas
  const { aplicarVigencia } = await import("../src/lib/vigencia-fuentes");
  const casos: import("../src/lib/vigencia-fuentes").CitaConVigencia[] = [
    { estado: "verificada", vigencia: "derogado" },
    { estado: "verificada", vigencia: "inexequible" },
    { estado: "verificada", vigencia: "desconocida" },
    { estado: "verificada", vigencia: "" },
    { estado: "verificada", vigencia: "vigente", vigencia_confirmada: true },
    { estado: "verificada", vigencia: "modificado", vigencia_confirmada: true },
    { estado: "verificada", vigencia: "vigente", vigencia_confirmada: false },
    { estado: "verificada", vigencia: undefined },
    { estado: "no_encontrada", vigencia: "derogado" },
  ];
  aplicarVigencia(casos);
  ok(casos[0].estado === "no_verificable" && /derogado/.test(casos[0].detalle || ""), "vigencia: derogado bloquea la certificación");
  ok(casos[1].estado === "no_verificable" && /inexequible/.test(casos[1].detalle || ""), "vigencia: inexequible bloquea la certificación");
  ok(casos[2].estado === "no_verificable" && /no está confirmada/.test(casos[2].detalle || ""), "vigencia: desconocida bloquea la certificación");
  ok(casos[3].estado === "no_verificable", "vigencia: vacía bloquea la certificación");
  ok(casos[4].estado === "verificada" && casos[5].estado === "verificada", "vigencia: vigente y modificado confirmados por abogado siguen verificables");
  ok(casos[6].estado === "no_verificable" && /no ha sido confirmada/.test(casos[6].detalle || ""), "vigencia: vigente sin confirmación de abogado bloquea la certificación");
  ok(casos[7].estado === "verificada", "vigencia: sentencias sin vigencia no se afectan");
  ok(casos[8].estado === "no_encontrada" && casos[8].detalle === undefined, "vigencia: no altera las citas no encontradas");

  // Propuesta de artículos para normas completas
  const sug = await import("../src/lib/sugerir-articulos");
  const cambiado = sug.aplicarArticulos("Hechos\n- Ley 640 de 2001\nFin", "Ley 640 de 2001", ["1", "5"]);
  ok(cambiado === "Hechos\n- Art. 1 de la Ley 640 de 2001\n- Art. 5 de la Ley 640 de 2001\nFin", "artículos: reemplaza la línea de la ley completa por una línea por artículo");
  ok(sug.aplicarArticulos("Sin la norma aquí", "Ley 640 de 2001", ["1"]) === null, "artículos: no cambia nada si no encuentra la cita");
  ok(sug.aplicarArticulos("- Ley 640 de 2001", "Ley 640 de 2001", []) === null, "artículos: sin artículos elegidos no cambia nada");
  ok(JSON.stringify(sug.partesNorma("Ley 640 de 2001")) === JSON.stringify({ tipo: "ley", numero: "640", anio: "2001" }), "artículos: separa tipo, número y año de la norma");
  const ranking = sug.sugerirArticulos(
    [
      { articulo: "1", titulo: "", contenido: "La conciliación extrajudicial en derecho es prejudicial." },
      { articulo: "2", titulo: "", contenido: "Trata de notificaciones." },
      { articulo: "3", titulo: "", contenido: "Conciliación y conciliación extrajudicial." },
    ],
    ["conciliacion", "extrajudicial"]
  );
  ok(ranking[0].articulo === "3" && ranking.length === 2, "artículos: propone primero el que más coincide y omite los que no tratan el tema");

  const ia = await import("../src/lib/cambios-ia");
  const base = "Hechos\nMe amparo en el artículo 86 y en el Decreto 2591 de 1991.\nAcudo a [NÚMERO] CP.";
  const v1 = ia.validarCambiosIA(base, [
    { original: "Decreto 2591 de 1991", propuesto: "Art. 1 del Decreto 2591 de 1991", motivo: "x" },
    { original: "no existe", propuesto: "algo", motivo: "" },
    { original: "[NÚMERO]", propuesto: "11", motivo: "" },
    { original: "artículo 86", propuesto: "artículo 86", motivo: "" },
    { original: "", propuesto: "x", motivo: "" },
  ]);
  ok(v1.validos.length === 2 && v1.rechazados.length === 3, "cambios IA: acepta solo reemplazos existentes y distintos");
  ok(v1.rechazados.some((r) => /no existe/.test(r.razon)) && v1.rechazados.some((r) => /igual/.test(r.razon)), "cambios IA: explica por qué rechaza cada propuesta");
  const v2 = ia.validarCambiosIA("uno. uno.", [{ original: "uno", propuesto: "dos", motivo: "" }]);
  ok(v2.validos.length === 0 && /más de una vez/.test(v2.rechazados[0].razon), "cambios IA: rechaza el texto que aparece más de una vez");
  const a1 = ia.aplicarCambiosIA(base, v1.validos);
  ok(a1.fallidos.length === 0 && a1.contenido.includes("Art. 1 del Decreto 2591 de 1991") && a1.contenido.includes("11 CP"), "cambios IA: aplica los cambios aprobados");
  const a2 = ia.aplicarCambiosIA(base, [{ original: "Decreto 2591 de 1991", propuesto: "X" }, { original: "no existe", propuesto: "Y" }]);
  ok(a2.contenido === base && a2.fallidos.length === 1, "cambios IA: si uno falla no modifica nada (todo o nada)");
  ok(ia.extraerListaJson("Aquí va:\n[{\"original\":\"a\",\"propuesto\":\"b\"}]\nFin")?.length === 1, "cambios IA: extrae el JSON aunque venga con texto alrededor");
  ok(ia.extraerListaJson("sin lista") === null && ia.extraerListaJson("[roto") === null, "cambios IA: respuesta sin JSON válido devuelve null");

  const ge = await import("../src/lib/glosario-expediente");
  const prop = ge.normalizarEntrada({ propuestas: [{ termino: "Caducidad", definicion: "Pérdida de la facultad", fuente: "CGP", origen: "abogado" }] });
  ok(prop.origen === "sistema" && prop.terminos.length === 1, "glosario: las propuestas siempre quedan como sistema, aunque el cliente diga abogado");
  const manual = ge.normalizarEntrada({ termino: "Demanda", definicion: "Escrito inicial" });
  ok(manual.origen === "abogado" && manual.terminos[0].termino === "Demanda", "glosario: un término escrito por la abogada queda como abogado");
  const lote = ge.normalizarEntrada({ terminos: [{ termino: "A", definicion: "x" }, { termino: "", definicion: "y" }, { termino: "B", definicion: "" }] });
  ok(lote.origen === "abogado" && lote.terminos.length === 1, "glosario: descarta términos sin nombre o sin definición");
  const tope = ge.normalizarEntrada({ terminos: Array.from({ length: 80 }, (_, i) => ({ termino: "T" + i, definicion: "d" })) });
  ok(tope.terminos.length === ge.MAX_TERMINOS_POR_LLAMADA, "glosario: no guarda más de 50 términos por llamada");
  ok(ge.normalizarEntrada(null).terminos.length === 0, "glosario: un cuerpo vacío no guarda nada");

  // Verificador de exactitud: citas textuales y cifras contra el texto real
  const ART14 =
    "Términos para resolver las distintas modalidades de peticiones. Salvo norma legal especial y so pena de sanción disciplinaria, toda petición deberá resolverse dentro de los quince (15) días siguientes a su recepción. Estará sometida a término especial la resolución de las siguientes peticiones: 1. Las peticiones de documentos y de información deberán resolverse dentro de los diez (10) días siguientes a su recepción. 2. Las peticiones mediante las cuales se eleva una consulta a las autoridades en relación con las materias a su cargo deberán resolverse dentro de los treinta (30) días siguientes a su recepción.";
  await db.execute({
    sql: `INSERT INTO normas (id,tipo,numero,anio,nombre_norma,alias,articulo,contenido,materia,url_fuente) VALUES (?,?,?,?,?,?,?,?,?,?)`,
    args: ["l1755-art-14", "ley", "1755", "2015", "Ley 1755 de 2015", "L1755", "14", ART14, "administrativo", "https://ejemplo.oficial/l1755"],
  });
  const bien = await verificarCitas(
    'Según el artículo 14 de la Ley 1755 de 2015, "toda petición deberá resolverse dentro de los quince (15) días siguientes a su recepción". Las consultas, en treinta (30) días.'
  );
  ok(bien.alertas.length === 0, "exactitud: cita literal y plazos correctos → sin alertas");
  const mal = await verificarCitas(
    'El artículo 14 de la Ley 1755 de 2015 dice que "toda petición deberá resolverse dentro de los veinte días hábiles". Las consultas se responden en 45 días.'
  );
  ok(mal.alertas.some((a) => a.tipo === "cita_textual"), "exactitud: detecta cita textual alterada");
  ok(mal.alertas.some((a) => a.tipo === "cifra" && a.fragmento.includes("45")), "exactitud: detecta plazo que no está en el artículo");
  const titulo = await verificarCitas('### Artículo 14 de la Ley 1755 de 2015\n\nEl plazo general es de 15 días; para documentos, de diez (10) días.');
  ok(titulo.alertas.length === 0, "exactitud: usa el artículo del título anterior como respaldo");

  const { __usarClienteDePrueba } = await import("../src/lib/anthropic");
  let paso = 0;
  __usarClienteDePrueba({
    messages: {
      create: async () => {
        paso++;
        if (paso === 1)
          return { stop_reason: "tool_use", usage: {}, content: [{ type: "tool_use", id: "t1", name: "obtener_articulo", input: { norma: "CST", articulo: "488" } }] };
        return { stop_reason: "end_turn", usage: {}, content: [{ type: "text", text: "El artículo 488 del CST fija tres años." }] };
      },
    },
  });
  const { ejecutarAgenteJuridico } = await import("../src/lib/agente-juridico");
  const r = await ejecutarAgenteJuridico({ mensajes: [{ role: "user", content: "¿prescripción?" }] });
  ok(r.herramientasUsadas[0]?.nombre === "obtener_articulo", "agente: consulta la base con herramientas");
  ok(r.texto.includes("Verificación automática de citas"), "agente: agrega la verificación de citas a la respuesta");

  // Catálogo de Croma: integridad, consultas destacadas y validación de cuerpos
  const { obtenerCatalogo, obtenerEndpoint, obtenerEndpointPorRuta } = await import("../src/lib/croma/catalogo");
  const { validarCuerpo } = await import("../src/lib/croma/validacion");
  const { CATEGORIAS_DESTACADAS } = await import("../src/lib/croma/destacadas");
  const catalogoCroma = obtenerCatalogo();
  ok(
    catalogoCroma.endpoints.length > 600 &&
      catalogoCroma.endpoints.every((e) => typeof e.id === "string" && e.path.startsWith("/")),
    "croma: catálogo con servicios válidos"
  );
  const radicado = obtenerEndpoint("rama-judicial-cases-by-radicado");
  ok(Boolean(radicado && radicado.path === "/co/rama-judicial/cases-by-radicado/v1"), "croma: búsqueda de endpoint por id");
  ok(
    Boolean(radicado && obtenerEndpointPorRuta(radicado.path)?.id === "rama-judicial-cases-by-radicado"),
    "croma: búsqueda de endpoint por ruta"
  );
  const destacadas = CATEGORIAS_DESTACADAS.flatMap((c) => c.consultas);
  ok(
    destacadas.length > 20 && destacadas.every((d) => obtenerEndpoint(d.endpointId)),
    "croma: todas las consultas destacadas existen en el catálogo"
  );
  if (radicado) {
    const v1 = validarCuerpo(radicado, { registration_number: "11001600001720180327700", cache: "" });
    ok(
      v1.ok && v1.cuerpo.registration_number === "11001600001720180327700" && !("cache" in v1.cuerpo),
      "croma: omite opcionales vacíos y acepta radicado válido"
    );
    ok(!validarCuerpo(radicado, { registration_number: "123" }).ok, "croma: rechaza radicado con formato inválido");
    ok(
      !validarCuerpo(radicado, { registration_number: "11001600001720180327700", extra: 1 }).ok,
      "croma: rechaza campos desconocidos"
    );
  }
  const entidad = obtenerEndpoint("rama-judicial-cases-by-entity");
  if (entidad) {
    const v2 = validarCuerpo(entidad, { name: "RAPPI", active_only: true, page: 2 });
    ok(v2.ok && v2.cuerpo.active_only === true && v2.cuerpo.page === 2, "croma: convierte booleanos y números");
    ok(!validarCuerpo(entidad, { name: "RAPPI", entity_type: "otro" }).ok, "croma: rechaza valores fuera del enum");
  }

  // Croma: catálogo localizado en español sin alterar identificadores, rutas ni enums
  const catalogoOriginal = JSON.parse(fs.readFileSync("src/lib/croma/catalogo.json", "utf8")) as {
    endpoints: Array<{
      id: string;
      name: string;
      path: string;
      country: string;
      source: string;
      required: string[];
      request_schema: Record<string, { enum?: unknown[]; type?: unknown; description?: string }>;
      example_request?: Record<string, unknown>;
    }>;
  };
  const originalPorId = new Map(catalogoOriginal.endpoints.map((e) => [e.id, e]));
  let estructuraIntacta = catalogoCroma.endpoints.length === catalogoOriginal.endpoints.length;
  let enumsIntactos = true;
  let ejemplosIntactos = true;
  for (const ep of catalogoCroma.endpoints) {
    const orig = originalPorId.get(ep.id);
    if (!orig || orig.path !== ep.path || orig.country !== ep.country) {
      estructuraIntacta = false;
      break;
    }
    const clavesOrig = Object.keys(orig.request_schema ?? {});
    const clavesEsp = Object.keys(ep.request_schema ?? {});
    if (clavesOrig.join("|") !== clavesEsp.join("|")) {
      estructuraIntacta = false;
      break;
    }
    if (JSON.stringify(orig.required) !== JSON.stringify(ep.required)) estructuraIntacta = false;
    if (JSON.stringify(orig.example_request ?? null) !== JSON.stringify(ep.example_request ?? null)) ejemplosIntactos = false;
    for (const clave of clavesOrig) {
      const a = orig.request_schema[clave]?.enum;
      const b = ep.request_schema[clave]?.enum;
      if (JSON.stringify(a ?? null) !== JSON.stringify(b ?? null)) {
        enumsIntactos = false;
        break;
      }
    }
  }
  ok(estructuraIntacta, "croma i18n: conserva ids, rutas, países, campos y requeridos originales");
  ok(enumsIntactos, "croma i18n: conserva intactos los valores enum de los esquemas");
  ok(ejemplosIntactos, "croma i18n: conserva intactos los ejemplos de petición");
  const ruafEs = obtenerEndpoint("ruaf-affiliations");
  const sniesEs = obtenerEndpoint("snies-program");
  const dianTariff = catalogoCroma.endpoints.find((e) => e.source === "Arancel DIAN");
  ok(
    ruafEs?.name === "Afiliaciones RUAF" &&
      sniesEs?.name === "Programa SNIES" &&
      Boolean(dianTariff) &&
      obtenerEndpoint("asamblea-sv-decree")?.name === "Decreto de la Asamblea Legislativa de El Salvador" &&
      obtenerEndpoint("banrep-series")?.name === "Series del Banco de la República" &&
      obtenerEndpoint("siata-geoportal-cameras")?.name === "Cámaras SIATA" &&
      obtenerEndpoint("contraloria-cl-dictamenes-search")?.name ===
        "Búsqueda de dictámenes de la Contraloría de Chile" &&
      obtenerEndpoint("us-bills-search")?.name === "Búsqueda de proyectos de ley de EE. UU." &&
      catalogoCroma.endpoints.every((e) => !/Croma|CROMA|e\.g\./i.test(e.name) && e.name.trim().length > 0),
    "croma i18n: nombres de servicios y fuentes traducidos al español"
  );
  const radicadoEs = obtenerEndpoint("rama-judicial-cases-by-radicado");
  ok(
    Boolean(radicadoEs?.description && radicadoEs.description.includes("radicado") && !radicadoEs.description.includes(" the ")) &&
      Boolean(radicadoEs?.request_schema?.registration_number?.description?.includes("radicado")),
    "croma i18n: descripciones del servicio y de sus campos en español"
  );
  const { etiquetaCampo, etiquetaOpcion, construirCuerpo } = await import("../src/lib/croma/formulario");
  ok(
    etiquetaCampo("abandonment_date") === "Fecha de abandono" &&
      etiquetaOpcion("state", "abrogated") === "Derogada" &&
      etiquetaOpcion("document_type", "CC") === "Cédula de ciudadanía (CC)",
    "croma i18n: etiquetas de campos y opciones de listas en español"
  );
  if (radicadoEs) {
    const armado = construirCuerpo(radicadoEs, { registration_number: "11001600001720180327700", cache: "false" });
    ok(
      armado.ok && armado.cuerpo.registration_number === "11001600001720180327700" && armado.cuerpo.cache === false,
      "croma i18n: el formulario conserva los valores crudos que espera la API"
    );
  }
  const capaCatalogo = fs.readFileSync("src/lib/croma/catalogo.es.json", "utf8");
  const capaEtiquetas = fs.readFileSync("src/lib/croma/etiquetas.es.json", "utf8");
  ok(
    !/dododo|Super19\d\d|# # #/.test(capaCatalogo) && !/dododo|Super19\d\d|# # #/.test(capaEtiquetas),
    "croma i18n: la capa de traducción no contiene artefactos de traducción"
  );
  ok(
    !/CROMA_API_KEY|croma_live_/.test(JSON.stringify(catalogoCroma)),
    "croma i18n: el catálogo enviado al cliente no incluye credenciales"
  );

  // Croma: traducción a español legible de las respuestas
  const {
    traducirClave,
    formatearValor,
    limitarTexto,
    extraerDatosRespuesta,
    construirVistaLegible,
    construirResumenRadicado,
    construirCamposParametros,
  } = await import("../src/lib/croma/legible");
  ok(
    traducirClave("document_url") === "URL del documento" &&
      traducirClave("registration_number") === "Número de registro / radicado" &&
      traducirClave("nombre_personalizado") === "Nombre personalizado",
    "croma legible: traduce etiquetas conocidas y humaniza las desconocidas"
  );
  ok(
    traducirClave("abandonment_date") === "Fecha de abandono" &&
      formatearValor("adjudication") === "Adjudicación" &&
      formatearValor("non_land_property") === "Bienes muebles",
    "croma legible: usa la capa de etiquetas y valores traducidos como respaldo"
  );
  ok(
    formatearValor(true) === "Sí" &&
      formatearValor(false) === "No" &&
      formatearValor("2024-03-05") === "05/03/2024" &&
      formatearValor("completed") === "Completado" &&
      formatearValor(1234567) === "1234567" &&
      formatearValor(1500000.5).length > 0,
    "croma legible: formatea booleanos, fechas sin desfase, enums y números enteros"
  );
  ok(
    limitarTexto("abcdefghij", 5) === "abcde…" && limitarTexto("abc", 10) === "abc",
    "croma legible: recorta textos largos con elipsis"
  );
  const envoltura = { job: { status: "completed" }, data: { found: true, total: 2 }, error: null };
  const desempaquetado = extraerDatosRespuesta(envoltura) as Record<string, unknown>;
  ok(
    desempaquetado.found === true && desempaquetado.total === 2 && !("job" in desempaquetado),
    "croma legible: desenvuelve el sobre data de la respuesta"
  );
  const datosEjemplo = {
    found: true,
    total: 2,
    as_of: "2025-01-15",
    results: [
      { id: 1, name: "Providencia A", state: "published", active: true },
      { id: 2, name: "Providencia B", state: "draft", active: false },
    ],
  };
  const secciones = construirVistaLegible(datosEjemplo, { maxElementos: 1 });
  const general = secciones.find((s) => s.tipo === "campos");
  const lista = secciones.find((s) => s.tipo === "lista");
  ok(
    Boolean(general?.campos?.some((c) => c.etiqueta === "Encontrado" && c.valor === "Sí")) &&
      Boolean(general?.campos?.some((c) => c.etiqueta === "Fecha de corte" && c.valor === "15/01/2025")),
    "croma legible: sección general con etiquetas y valores en español"
  );
  ok(
    lista?.titulo === "Resultados" &&
      lista?.elementos?.length === 1 &&
      lista?.elementos?.[0]?.titulo === "Providencia A" &&
      Boolean(lista?.elementos?.[0]?.campos.some((c) => c.etiqueta === "Estado" && c.valor === "Publicado")) &&
      Boolean(lista?.nota?.includes("1 de 2")),
    "croma legible: lista de elementos traducida, limitada y con nota"
  );
  const datosRadicado = {
    found: true,
    primary_case: {
      court: "Juzgado 1 Civil del Circuito de Bogotá",
      department: "Bogotá D.C.",
      start_date: "2020-02-10",
      last_action_date: "2024-11-20",
      parties_text: "ANA PÉREZ vs. EMPRESA SAS",
    },
    actions: [
      { id: "a1", sequence: 1, action_date: "2020-02-10", action_type: "Demanda", note: "Presentación de la demanda." },
      { id: "a2", sequence: 2, action_date: "2024-11-20", action_type: "Sentencia", note: "Fallo de primera instancia." },
    ],
    pagination: { total: 5 },
  };
  const resumen = construirResumenRadicado(datosRadicado);
  ok(
    Boolean(
      resumen &&
        resumen.encontrado &&
        resumen.fechaInicio === "10/02/2020" &&
        resumen.ultimaActuacion === "20/11/2024" &&
        resumen.actuaciones.length === 2 &&
        resumen.actuaciones[0].tipo === "Demanda" &&
        resumen.totalActuaciones === 5
    ),
    "croma legible: resumen de radicado con fechas en español y total de actuaciones"
  );
  ok(
    construirResumenRadicado({ found: false, actions: [] })?.encontrado === false,
    "croma legible: detecta radicado no encontrado"
  );
  const seccionesRadicado = construirVistaLegible(datosRadicado, {
    excluir: ["found", "primary_case", "actions"],
    sinMensajeVacio: true,
  });
  ok(
    seccionesRadicado.length > 0 &&
      seccionesRadicado.every((s) => !["Encontrado", "Proceso principal", "Actuaciones"].includes(s.titulo)),
    "croma legible: respeta las claves excluidas para el resumen especial"
  );
  const camposParam = construirCamposParametros({
    registration_number: "11001600001720180327700",
    cache: true,
    from_date: "2024-01-01",
  });
  ok(
    camposParam.some((c) => c.etiqueta === "Número de registro / radicado" && c.valor === "11001600001720180327700") &&
      camposParam.some((c) => c.etiqueta === "En caché" && c.valor === "Sí") &&
      camposParam.some((c) => c.etiqueta === "Fecha inicial" && c.valor === "01/01/2024"),
    "croma legible: parámetros de entrada traducidos para el PDF"
  );

  // Prompts: plantilla con campos obligatorios/opcionales y áreas del dashboard
  const { generarPromptConValores, TEXTO_CAMPO_OPCIONAL_VACIO } = await import("../src/lib/prompts/plantilla");
  const { CATEGORIAS_PROMPT, obtenerCategoriaPrompt, normalizarBusqueda } = await import("../src/lib/prompts/categorias");
  const camposPrueba = [
    { key: "c1", label: "Capital", obligatorio: true },
    { key: "c2", label: "Plazo (opcional)", obligatorio: false },
  ];
  const plantillaPrueba = "Capital: {{c1}}\nPlazo: {{c2}}";
  ok(
    generarPromptConValores(plantillaPrueba, camposPrueba, { c1: "1000" }) ===
      `Capital: 1000\nPlazo: ${TEXTO_CAMPO_OPCIONAL_VACIO}`,
    "prompts: campo opcional vacío usa la nota del sitio"
  );
  ok(
    generarPromptConValores(plantillaPrueba, camposPrueba, { c1: " ", c2: "30 días" }) ===
      "Capital: ___\nPlazo: 30 días",
    "prompts: obligatorio vacío queda como ___ y opcional diligenciado se respeta"
  );
  ok(
    CATEGORIAS_PROMPT.length === 15 &&
      CATEGORIAS_PROMPT.every((c) => c.id && c.nombre && c.icono) &&
      obtenerCategoriaPrompt("calculadoras")?.nombre === "Calculadoras" &&
      normalizarBusqueda("Prescripción Penal") === "prescripcion penal",
    "prompts: 15 áreas válidas y búsqueda sin tildes"
  );

  // Asistente IA de Prompts: helpers, ejecución con Claude simulado, límites y auditoría
  const { construirPromptFinal, construirMensajesPrompt, normalizarHistorial } = await import(
    "../src/lib/prompts/asistente"
  );
  const promptAsistente = {
    titulo: "Escrito de prueba",
    prompt_base: "Redacta un escrito sobre {{hecho}}. Plazo: {{plazo}}.",
    campos: [
      { key: "hecho", label: "Hecho", obligatorio: true },
      { key: "plazo", label: "Plazo", obligatorio: false },
    ],
  };
  const sinHecho = construirPromptFinal(promptAsistente, { hecho: "  " });
  ok(
    !sinHecho.ok && sinHecho.message.includes("Hecho"),
    "asistente prompts: exige campos obligatorios en el servidor"
  );
  const armado = construirPromptFinal(promptAsistente, { hecho: "despido injusto" });
  ok(
    armado.ok && armado.promptFinal === `Redacta un escrito sobre despido injusto. Plazo: ${TEXTO_CAMPO_OPCIONAL_VACIO}.`,
    "asistente prompts: arma el prompt final con los valores diligenciados"
  );
  const promptFinalPrueba = armado.ok ? armado.promptFinal : "";
  const mensajesIniciales = construirMensajesPrompt(promptFinalPrueba);
  ok(
    mensajesIniciales.length === 1 &&
      mensajesIniciales[0].role === "user" &&
      mensajesIniciales[0].content.includes("<prompt>") &&
      mensajesIniciales[0].content.includes("Redacta un escrito sobre despido injusto"),
    "asistente prompts: el primer turno ordena ejecutar el prompt final"
  );
  const mensajesSeguimiento = construirMensajesPrompt(
    promptFinalPrueba,
    [
      { rol: "assistant", contenido: "Respuesta inicial" },
      { rol: "user", contenido: "Pregunta anterior" },
      { rol: "assistant", contenido: "Respuesta anterior" },
    ],
    "¿Qué pruebas faltan?"
  );
  ok(
    mensajesSeguimiento.length === 5 &&
      mensajesSeguimiento[1].role === "assistant" &&
      mensajesSeguimiento[mensajesSeguimiento.length - 1].content === "¿Qué pruebas faltan?",
    "asistente prompts: conserva historial alternado y agrega la pregunta de seguimiento"
  );
  const fusion = construirMensajesPrompt("Prompt X", [{ rol: "user", contenido: "Seguido" }], "Otra");
  ok(
    fusion.length === 1 && fusion[0].content.includes("Seguido") && fusion[0].content.includes("Otra"),
    "asistente prompts: fusiona turnos consecutivos del mismo rol"
  );
  ok(
    normalizarHistorial([
      { rol: "system", contenido: "x" },
      { rol: "assistant", contenido: "ok" },
    ]).length === 1,
    "asistente prompts: descarta roles inválidos del historial"
  );

  process.env.JWT_SECRET =
    process.env.JWT_SECRET || "secreto-de-pruebas-con-mas-de-32-caracteres-123";
  await db.execute({
    sql: `INSERT INTO abogados (id, email, password, nombre, plan_id, consultas_ia_usadas, periodo_inicio)
          VALUES (?, ?, ?, ?, 'free', 0, datetime('now'))`,
    args: ["ab-test-asistente", "asistente@example.com", "hash", "Abogado Prueba"],
  });
  await db.execute({
    sql: `INSERT INTO prompts (id, categoria, titulo, descripcion, campos, prompt_base, activo)
          VALUES (?, ?, ?, ?, ?, ?, 1)`,
    args: [
      "prompt-test-asistente",
      "laboral",
      "Escrito de prueba",
      "Prueba",
      JSON.stringify(promptAsistente.campos),
      promptAsistente.prompt_base,
    ],
  });

  let ultimaLlamada: any = null;
  __usarClienteDePrueba({
    messages: {
      create: async (params: any) => {
        ultimaLlamada = params;
        return {
          stop_reason: "end_turn",
          usage: { input_tokens: 10, output_tokens: 5 },
          content: [{ type: "text", text: "Resultado del asistente de prueba." }],
        };
      },
    },
  });
  const { generateToken } = await import("../src/lib/auth");
  const { POST: ejecutarPromptIA } = await import("../src/app/api/v1/ia/prompts/route");
  const tokenPrueba = generateToken("ab-test-asistente", "asistente@example.com");
  const llamarAsistente = async (body: any, token: string | null = tokenPrueba) =>
    ejecutarPromptIA(
      new Request("http://localhost/api/v1/ia/prompts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      }) as any
    );

  const r1 = await llamarAsistente({
    promptId: "prompt-test-asistente",
    valores: { hecho: "despido injusto" },
  });
  const d1 = await r1.json();
  ok(
    r1.status === 200 &&
      d1.success === true &&
      String(d1.respuesta || "").startsWith("Resultado del asistente de prueba.") &&
      String(d1.respuesta || "").includes("Verificación automática de citas"),
    "api prompts IA: ejecuta el prompt y devuelve la respuesta de Claude"
  );
  ok(
    Boolean(ultimaLlamada?.messages?.[0]?.content?.includes("Redacta un escrito sobre despido injusto")),
    "api prompts IA: envía el prompt final reconstruido desde la base"
  );

  const r2 = await llamarAsistente({
    promptId: "prompt-test-asistente",
    valores: { hecho: "despido injusto" },
    pregunta: "¿Qué pruebas faltan?",
    historial: [{ rol: "assistant", contenido: "Resultado del asistente de prueba." }],
  });
  const d2 = await r2.json();
  ok(r2.status === 200 && d2.success === true, "api prompts IA: responde preguntas de seguimiento");
  const msgs2 = ultimaLlamada?.messages || [];
  ok(
    msgs2.length === 3 &&
      msgs2[1].role === "assistant" &&
      msgs2[2].role === "user" &&
      msgs2[2].content === "¿Qué pruebas faltan?",
    "api prompts IA: mantiene el prompt ejecutado y el historial en el seguimiento"
  );

  const rSinCampos = await llamarAsistente({ promptId: "prompt-test-asistente", valores: {} });
  ok(rSinCampos.status === 400, "api prompts IA: rechaza el prompt si faltan campos obligatorios");
  const rSinAuth = await llamarAsistente(
    { promptId: "prompt-test-asistente", valores: { hecho: "x" } },
    null
  );
  ok(rSinAuth.status === 401, "api prompts IA: exige sesión");
  const rNoExiste = await llamarAsistente({ promptId: "no-existe", valores: { hecho: "x" } });
  ok(rNoExiste.status === 404, "api prompts IA: rechaza prompts inexistentes");

  const uso = await db.execute({
    sql: "SELECT consultas_ia_usadas FROM abogados WHERE id = ?",
    args: ["ab-test-asistente"],
  });
  ok(
    Number(uso.rows[0].consultas_ia_usadas) === 2,
    "api prompts IA: cada ejecución consume 1 consulta IA"
  );
  const auditoria = await db.execute({
    sql: "SELECT tipo, expediente_id FROM consultas_ia WHERE abogado_id = ? ORDER BY id",
    args: ["ab-test-asistente"],
  });
  ok(
    auditoria.rows.length === 2 &&
      auditoria.rows.every((f: any) => f.tipo === "prompt" && f.expediente_id === null),
    "api prompts IA: registra auditoría con tipo prompt y sin expediente"
  );

  await db.execute({
    sql: "UPDATE abogados SET consultas_ia_usadas = 5 WHERE id = ?",
    args: ["ab-test-asistente"],
  });
  const rLimite = await llamarAsistente({
    promptId: "prompt-test-asistente",
    valores: { hecho: "despido injusto" },
  });
  const dLimite = await rLimite.json();
  ok(
    rLimite.status === 429 && dLimite.error === "LIMIT_EXCEEDED",
    "api prompts IA: respeta el límite de consultas IA del plan"
  );

  // Saldo de Anthropic agotado: mensaje claro para el abogado, sin consumir su cuota
  const { errorIA, esErrorSaldoIA, MENSAJE_SALDO_IA_AGOTADO } = await import("../src/lib/anthropic");
  const errorSaldo = Object.assign(
    new Error(
      '400 {"type":"error","error":{"type":"invalid_request_error","message":"Your credit balance is too low to access the Anthropic API. Please go to Plans & Billing to upgrade or purchase credits."}}'
    ),
    { status: 400 }
  );
  const traducidoSaldo = errorIA(errorSaldo);
  ok(
    esErrorSaldoIA(errorSaldo) &&
      traducidoSaldo.status === 402 &&
      traducidoSaldo.codigo === "SALDO_IA_AGOTADO" &&
      traducidoSaldo.message === MENSAJE_SALDO_IA_AGOTADO &&
      traducidoSaldo.message.startsWith("El saldo de la IA se agotó. Avisa al administrador"),
    "ia: detecta el saldo agotado de Anthropic y devuelve el mensaje para el abogado"
  );
  ok(
    errorIA({ status: 400, message: "invalid request" }).codigo === undefined,
    "ia: un 400 distinto del saldo sigue usando el mensaje genérico"
  );

  await db.execute({
    sql: "UPDATE abogados SET consultas_ia_usadas = 0 WHERE id = ?",
    args: ["ab-test-asistente"],
  });
  __usarClienteDePrueba({
    messages: {
      create: async () => {
        throw errorSaldo;
      },
    },
  });
  const rSaldo = await (async () => {
    const consoleErrorOriginal = console.error;
    console.error = () => {};
    try {
      return await llamarAsistente({
        promptId: "prompt-test-asistente",
        valores: { hecho: "despido injusto" },
      });
    } finally {
      console.error = consoleErrorOriginal;
    }
  })();
  const dSaldo = await rSaldo.json();
  ok(
    rSaldo.status === 402 &&
      dSaldo.error === "SALDO_IA_AGOTADO" &&
      dSaldo.message === MENSAJE_SALDO_IA_AGOTADO,
    "api prompts IA: informa el saldo agotado con el mensaje acordado"
  );
  const usoSaldo = await db.execute({
    sql: "SELECT consultas_ia_usadas FROM abogados WHERE id = ?",
    args: ["ab-test-asistente"],
  });
  ok(
    Number(usoSaldo.rows[0].consultas_ia_usadas) === 0,
    "api prompts IA: no descuenta consultas del plan cuando falla el saldo de Anthropic"
  );

  // Firma Jurídica IA: 30 especialistas y consultas directas con Claude
  const {
    ESPECIALISTAS_FIRMA,
    NUCLEOS_FIRMA,
    MARCO_TRANSVERSAL_FIRMA,
    RUTAS_TRABAJO_FIRMA,
    MAX_PREGUNTA_FIRMA,
    MAX_CONTEXTO_FIRMA,
    construirMensajesFirma,
    instruccionesEspecialistaFirma,
    obtenerEspecialistaFirma,
  } = await import("../src/lib/firma-juridica");

  const nombresEsperados = [
    "Civil",
    "Familia",
    "Laboral",
    "Empresarial",
    "Penal",
    "Redacción",
    "Oralidad",
    "Investigación",
    "Estrategia",
    "Sucesiones",
    "Tributario",
    "Migratorio",
    "Consumidor",
    "Digital y Datos",
  ];
  const idsFirma = ESPECIALISTAS_FIRMA.map((e) => e.id);
  ok(
    ESPECIALISTAS_FIRMA.length === 30 &&
      new Set(idsFirma).size === 30 &&
      NUCLEOS_FIRMA.length === 3 &&
      nombresEsperados.every((nombre) => ESPECIALISTAS_FIRMA.some((e) => e.nombre === nombre)) &&
      ESPECIALISTAS_FIRMA.every(
        (e) =>
          e.area.length > 3 &&
          e.descripcion.length > 20 &&
          e.enfoque.length > 20 &&
          e.funciones.length >= 3 &&
          e.marcoLegal.length >= 3 &&
          e.sugerencias.length >= 3
      ) &&
      NUCLEOS_FIRMA.every(
        (n) =>
          n.descripcion.length > 20 &&
          ESPECIALISTAS_FIRMA.filter((e) => e.nucleo === n.id).length >= 4
      ) &&
      MARCO_TRANSVERSAL_FIRMA.length >= 4 &&
      RUTAS_TRABAJO_FIRMA.length >= 3 &&
      RUTAS_TRABAJO_FIRMA.every(
        (r) =>
          r.especialistas.length >= 2 &&
          r.especialistas.every((id) => Boolean(obtenerEspecialistaFirma(id)))
      ),
    "firma jurídica: catálogo de 30 especialistas en 3 núcleos con marco legal y sugerencias"
  );

  const ambientalFirma = obtenerEspecialistaFirma("ambiental");
  ok(
    Boolean(ambientalFirma) &&
      ambientalFirma!.funciones.length >= 8 &&
      ambientalFirma!.marcoLegal.length >= 14 &&
      ambientalFirma!.marcoLegal.some((m) => m.norma.includes("Ley 1333 de 2009")) &&
      ambientalFirma!.marcoLegal.some((m) => m.norma.includes("Ley 2387 de 2024")) &&
      ambientalFirma!.marcoLegal.some((m) => m.norma.includes("Ley 2111 de 2021")) &&
      ambientalFirma!.marcoLegal.some((m) => m.norma.includes("Ley 2273 de 2022")) &&
      ambientalFirma!.sugerencias.length >= 5,
    "firma jurídica: perfil ambiental ampliado con marco legal verificable"
  );

  const dorianFirma = obtenerEspecialistaFirma("dorian")!;
  const instruccionesDorian = instruccionesEspecialistaFirma(
    dorianFirma,
    "El arrendatario dejó de pagar tres meses y no ha entregado el inmueble."
  );
  ok(
    instruccionesDorian.includes("especialista en Derecho Civil") &&
      instruccionesDorian.includes("Derecho Civil") &&
      instruccionesDorian.includes("Código Civil") &&
      instruccionesDorian.includes("<contexto>") &&
      instruccionesDorian.includes("El arrendatario dejó de pagar tres meses") &&
      instruccionesDorian.includes("herramientas de la base de IAbogados"),
    "firma jurídica: arma las instrucciones del especialista con su enfoque, marco legal y contexto"
  );
  ok(
    !instruccionesEspecialistaFirma(dorianFirma).includes("<contexto>"),
    "firma jurídica: no agrega bloque de contexto cuando el abogado no lo envía"
  );

  const mensajesFirma = construirMensajesFirma({
    pregunta: "¿Qué norma aplica?",
    historial: [
      { rol: "assistant", contenido: "Saludo inicial" },
      { rol: "user", contenido: "Primera pregunta" },
      { rol: "assistant", contenido: "Primera respuesta" },
      { rol: "system", contenido: "ignorar" },
      { rol: "user", contenido: "Repetida" },
    ],
  });
  ok(
    mensajesFirma.length === 3 &&
      mensajesFirma[0].role === "user" &&
      mensajesFirma[0].content === "Primera pregunta" &&
      mensajesFirma[1].role === "assistant" &&
      mensajesFirma[1].content === "Primera respuesta" &&
      mensajesFirma[2].role === "user" &&
      mensajesFirma[2].content.includes("Repetida") &&
      mensajesFirma[2].content.includes("¿Qué norma aplica?"),
    "firma jurídica: normaliza el historial, descarta turnos inválidos y fusiona mensajes consecutivos"
  );

  const { POST: consultarFirmaIA } = await import("../src/app/api/v1/ia/firma/route");
  const llamarFirma = async (body: any, token: string | null = tokenPrueba) =>
    consultarFirmaIA(
      new Request("http://localhost/api/v1/ia/firma", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      }) as any
    );

  __usarClienteDePrueba({
    messages: {
      create: async (params: any) => {
        ultimaLlamada = params;
        return {
          stop_reason: "end_turn",
          usage: { input_tokens: 12, output_tokens: 7 },
          content: [{ type: "text", text: "Análisis de Dorian de prueba." }],
        };
      },
    },
  });

  const rFirmaSinAuth = await llamarFirma({ especialistaId: "dorian", pregunta: "Hola" }, null);
  ok(rFirmaSinAuth.status === 401, "api firma IA: exige sesión");
  const rFirmaSinId = await llamarFirma({ pregunta: "Hola" });
  ok(rFirmaSinId.status === 400, "api firma IA: exige el especialista");
  const rFirmaNoExiste = await llamarFirma({ especialistaId: "no-existe", pregunta: "Hola" });
  ok(rFirmaNoExiste.status === 404, "api firma IA: rechaza especialistas inexistentes");
  const rFirmaCorta = await llamarFirma({ especialistaId: "dorian", pregunta: "x" });
  ok(rFirmaCorta.status === 400, "api firma IA: rechaza preguntas demasiado cortas");
  const rFirmaLarga = await llamarFirma({
    especialistaId: "dorian",
    pregunta: "x".repeat(MAX_PREGUNTA_FIRMA + 1),
  });
  ok(rFirmaLarga.status === 400, "api firma IA: rechaza preguntas demasiado largas");
  const rFirmaContextoLargo = await llamarFirma({
    especialistaId: "dorian",
    pregunta: "¿Qué norma aplica?",
    contexto: "x".repeat(MAX_CONTEXTO_FIRMA + 1),
  });
  ok(rFirmaContextoLargo.status === 400, "api firma IA: rechaza contextos demasiado largos");

  const rFirma1 = await llamarFirma({
    especialistaId: "dorian",
    pregunta: "¿Qué acción procede por incumplimiento de un contrato de arrendamiento?",
    contexto: "El arrendatario dejó de pagar tres meses y no ha entregado el inmueble.",
  });
  const dFirma1 = await rFirma1.json();
  const systemFirma1 = ultimaLlamada?.system?.[0]?.text || "";
  ok(
    rFirma1.status === 200 &&
      dFirma1.success === true &&
      dFirma1.especialista?.id === "dorian" &&
      dFirma1.especialista?.nombre === "Civil" &&
      String(dFirma1.respuesta || "").startsWith("Análisis de Dorian de prueba.") &&
      String(dFirma1.respuesta || "").includes("Verificación automática de citas") &&
      Boolean(dFirma1.citas) &&
      dFirma1.limite?.usados === 1 &&
      dFirma1.limite?.maximo === 5,
    "api firma IA: responde con el especialista elegido y verifica las citas"
  );
  ok(
    systemFirma1.includes("especialista en Derecho Civil") &&
      systemFirma1.includes("Derecho Civil") &&
      systemFirma1.includes("REGLAS OBLIGATORIAS SOBRE FUENTES") &&
      systemFirma1.includes("El arrendatario dejó de pagar tres meses") &&
      ultimaLlamada?.messages?.length === 1 &&
      ultimaLlamada?.messages?.[0]?.content ===
        "¿Qué acción procede por incumplimiento de un contrato de arrendamiento?" &&
      Array.isArray(ultimaLlamada?.tools) &&
      ultimaLlamada.tools.length >= 4,
    "api firma IA: usa las reglas jurídicas, las herramientas de la base y el contexto del caso"
  );

  const rFirma2 = await llamarFirma({
    especialistaId: "dorian",
    pregunta: "¿Y qué pruebas debo aportar?",
    historial: [
      {
        rol: "user",
        contenido: "¿Qué acción procede por incumplimiento de un contrato de arrendamiento?",
      },
      { rol: "assistant", contenido: "Análisis de Dorian de prueba." },
    ],
  });
  const dFirma2 = await rFirma2.json();
  const msgsFirma2 = ultimaLlamada?.messages || [];
  ok(
    rFirma2.status === 200 &&
      dFirma2.success === true &&
      msgsFirma2.length === 3 &&
      msgsFirma2[1].role === "assistant" &&
      msgsFirma2[2].role === "user" &&
      msgsFirma2[2].content === "¿Y qué pruebas debo aportar?",
    "api firma IA: mantiene el historial de la conversación con el especialista"
  );

  const rFirmaKai = await llamarFirma({
    especialistaId: "kai",
    pregunta: "¿Cómo estructuro la defensa penal?",
  });
  const dFirmaKai = await rFirmaKai.json();
  const systemFirmaKai = ultimaLlamada?.system?.[0]?.text || "";
  ok(
    rFirmaKai.status === 200 &&
      dFirmaKai.especialista?.nombre === "Penal" &&
      systemFirmaKai.includes("especialista en Derecho Penal") &&
      systemFirmaKai.includes("Derecho Penal"),
    "api firma IA: cada especialista responde con su propia identidad y enfoque"
  );

  const usoFirma = await db.execute({
    sql: "SELECT consultas_ia_usadas FROM abogados WHERE id = ?",
    args: ["ab-test-asistente"],
  });
  const auditoriaFirma = await db.execute({
    sql: "SELECT tipo, expediente_id FROM consultas_ia WHERE abogado_id = ? AND tipo = 'firma' ORDER BY id",
    args: ["ab-test-asistente"],
  });
  ok(
    Number(usoFirma.rows[0].consultas_ia_usadas) === 3 &&
      auditoriaFirma.rows.length === 3 &&
      auditoriaFirma.rows.every((f: any) => f.tipo === "firma" && f.expediente_id === null),
    "api firma IA: consume 1 consulta IA por respuesta y registra auditoría tipo firma"
  );

  await db.execute({
    sql: "UPDATE abogados SET consultas_ia_usadas = 5 WHERE id = ?",
    args: ["ab-test-asistente"],
  });
  const rFirmaLimite = await llamarFirma({
    especialistaId: "alba",
    pregunta: "¿Cómo se fija la cuota alimentaria?",
  });
  const dFirmaLimite = await rFirmaLimite.json();
  ok(
    rFirmaLimite.status === 429 && dFirmaLimite.error === "LIMIT_EXCEEDED",
    "api firma IA: respeta el límite de consultas IA del plan"
  );

  await db.execute({
    sql: "UPDATE abogados SET consultas_ia_usadas = 0 WHERE id = ?",
    args: ["ab-test-asistente"],
  });
  __usarClienteDePrueba({
    messages: {
      create: async () => {
        throw errorSaldo;
      },
    },
  });
  const rFirmaSaldo = await (async () => {
    const consoleErrorOriginal = console.error;
    console.error = () => {};
    try {
      return await llamarFirma({
        especialistaId: "max",
        pregunta: "¿Cómo se calcula una liquidación laboral?",
      });
    } finally {
      console.error = consoleErrorOriginal;
    }
  })();
  const dFirmaSaldo = await rFirmaSaldo.json();
  const usoFirmaSaldo = await db.execute({
    sql: "SELECT consultas_ia_usadas FROM abogados WHERE id = ?",
    args: ["ab-test-asistente"],
  });
  ok(
    rFirmaSaldo.status === 402 &&
      dFirmaSaldo.error === "SALDO_IA_AGOTADO" &&
      dFirmaSaldo.message === MENSAJE_SALDO_IA_AGOTADO &&
      Number(usoFirmaSaldo.rows[0].consultas_ia_usadas) === 0,
    "api firma IA: informa el saldo agotado con el mensaje acordado y sin descontar cuota"
  );

  // Dictado por voz: transcripción para la app de escritorio (Electron)
  const { POST: transcribirDictadoApi } = await import("../src/app/api/v1/ia/dictado/route");
  const {
    MAX_BYTES_AUDIO_DICTADO,
    ErrorDictado,
    __usarTranscriptorDePrueba,
    transcribirAudio,
  } = await import("../src/lib/dictado");

  const formularioDictado = (audio: Blob | null) => {
    const fd = new FormData();
    if (audio) fd.append("audio", audio, "dictado.webm");
    return fd;
  };
  const llamarDictadoApi = async (form: FormData, token: string | null = tokenPrueba) =>
    transcribirDictadoApi(
      new Request("http://localhost/api/v1/ia/dictado", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: form,
      }) as any
    );

  const audioCorto = () => new Blob([new Uint8Array(1200)], { type: "audio/webm" });
  const rDictSinAuth = await llamarDictadoApi(formularioDictado(audioCorto()), null);
  ok(rDictSinAuth.status === 401, "api dictado: exige sesión");
  const rDictSinAudio = await llamarDictadoApi(formularioDictado(null));
  ok(rDictSinAudio.status === 400, "api dictado: exige el audio");
  const rDictTipoMalo = await llamarDictadoApi(
    formularioDictado(new Blob([new Uint8Array(1200)], { type: "text/plain" }))
  );
  ok(rDictTipoMalo.status === 400, "api dictado: rechaza formatos que no son audio");
  const rDictGrande = await llamarDictadoApi(
    formularioDictado(new Blob([new Uint8Array(MAX_BYTES_AUDIO_DICTADO + 1)], { type: "audio/webm" }))
  );
  ok(rDictGrande.status === 413, "api dictado: rechaza audios demasiado grandes");

  let audioRecibido: any = null;
  __usarTranscriptorDePrueba(async (audio) => {
    audioRecibido = audio;
    return { texto: "Comparecer al despacho el lunes.", modelo: "whisper-dictado-prueba" };
  });
  const rDictOk = await llamarDictadoApi(
    formularioDictado(new Blob([new Uint8Array(1500)], { type: "audio/webm;codecs=opus" }))
  );
  const dDictOk = await rDictOk.json();
  ok(
    rDictOk.status === 200 &&
      dDictOk.success === true &&
      dDictOk.texto === "Comparecer al despacho el lunes." &&
      dDictOk.modelo === "whisper-dictado-prueba" &&
      audioRecibido?.size === 1500 &&
      String(audioRecibido?.type || "").startsWith("audio/webm"),
    "api dictado: transcribe el audio y devuelve el texto en español"
  );

  __usarTranscriptorDePrueba(async () => ({ texto: "", modelo: "whisper-dictado-prueba" }));
  const rDictVacio = await llamarDictadoApi(formularioDictado(audioCorto()));
  const dDictVacio = await rDictVacio.json();
  ok(
    rDictVacio.status === 200 && dDictVacio.success === true && dDictVacio.texto === "",
    "api dictado: acepta segmentos sin voz y devuelve texto vacío"
  );

  __usarTranscriptorDePrueba(async () => {
    throw new ErrorDictado("DICTADO_ERROR", "No se pudo transcribir el audio.", 502);
  });
  const rDictError = await llamarDictadoApi(formularioDictado(audioCorto()));
  const dDictError = await rDictError.json();
  ok(
    rDictError.status === 502 &&
      dDictError.error === "DICTADO_ERROR" &&
      String(dDictError.message || "").includes("transcribir"),
    "api dictado: informa el error de transcripción con su estado"
  );
  __usarTranscriptorDePrueba(null);

  const groqOriginal = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  let errorSinClave: any = null;
  try {
    await transcribirAudio(new File([new Uint8Array(900)], "dictado.webm", { type: "audio/webm" }));
  } catch (err) {
    errorSinClave = err;
  }
  if (groqOriginal !== undefined) process.env.GROQ_API_KEY = groqOriginal;
  ok(
    errorSinClave instanceof ErrorDictado &&
      errorSinClave.codigo === "DICTADO_NO_DISPONIBLE" &&
      errorSinClave.status === 503,
    "dictado: sin GROQ_API_KEY devuelve DICTADO_NO_DISPONIBLE (503)"
  );

  // Respaldo entre modelos de Groq y mensaje claro al agotar el límite diario.
  const fetchOriginal = globalThis.fetch;
  const modelosLlamados: string[] = [];
  const respuestaGroq = (status: number, cuerpo: any) =>
    new Response(JSON.stringify(cuerpo), {
      status,
      headers: { "content-type": "application/json" },
    });
  const consoleErrorDictado = console.error;
  console.error = () => {};
  try {
    process.env.GROQ_API_KEY = "clave-prueba-dictado";
    globalThis.fetch = (async (input: any, init?: any) => {
      if (String(input).includes("api.groq.com/openai/v1/audio/transcriptions")) {
        const modelo = String((init?.body as FormData | undefined)?.get("model") || "");
        modelosLlamados.push(modelo);
        if (modelo === "whisper-large-v3-turbo") {
          return respuestaGroq(429, {
            error: { message: "Rate limit reached for requests per day (RPD)" },
          });
        }
        return respuestaGroq(200, { text: "Hola desde el respaldo" });
      }
      return fetchOriginal(input, init);
    }) as typeof fetch;

    const rDictRespaldo = await transcribirAudio(
      new File([new Uint8Array(900)], "dictado.webm", { type: "audio/webm" })
    );
    ok(
      rDictRespaldo.texto === "Hola desde el respaldo" &&
        rDictRespaldo.modelo === "whisper-large-v3" &&
        modelosLlamados.join(",") === "whisper-large-v3-turbo,whisper-large-v3",
      "dictado: si el modelo principal agota su cupo diario usa el modelo de respaldo"
    );

    modelosLlamados.length = 0;
    globalThis.fetch = (async (input: any, init?: any) => {
      if (String(input).includes("api.groq.com/openai/v1/audio/transcriptions")) {
        const modelo = String((init?.body as FormData | undefined)?.get("model") || "");
        modelosLlamados.push(modelo);
        return respuestaGroq(429, {
          error: { message: "Rate limit reached for requests per day (RPD)" },
        });
      }
      return fetchOriginal(input, init);
    }) as typeof fetch;

    let errorLimite: any = null;
    try {
      await transcribirAudio(
        new File([new Uint8Array(900)], "dictado.webm", { type: "audio/webm" })
      );
    } catch (err) {
      errorLimite = err;
    }
    ok(
      errorLimite instanceof ErrorDictado &&
        errorLimite.codigo === "DICTADO_LIMITE" &&
        errorLimite.status === 429 &&
        /límite diario/i.test(errorLimite.message) &&
        modelosLlamados.length === 2,
      "dictado: informa el límite diario cuando ambos modelos lo alcanzan"
    );
  } finally {
    globalThis.fetch = fetchOriginal;
    console.error = consoleErrorDictado;
    if (groqOriginal !== undefined) process.env.GROQ_API_KEY = groqOriginal;
    else delete process.env.GROQ_API_KEY;
  }

  // Gestión de Casos: atención inicial (consulta y aceptación) y cierre de expedientes
  const { GET: listarAtenciones, POST: crearAtencion } = await import(
    "../src/app/api/v1/atenciones-iniciales/route"
  );
  const { PATCH: actualizarAtencion } = await import("../src/app/api/v1/atenciones-iniciales/[id]/route");
  const { GET: listarCierres, POST: crearCierre, DELETE: reabrirCaso } = await import(
    "../src/app/api/v1/cierres/route"
  );
  const { POST: crearExpediente } = await import("../src/app/api/v1/expedientes/route");

  const authHeaders = (token = tokenPrueba) => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });
  const crearAtencionApi = (body: any, token = tokenPrueba) =>
    crearAtencion(
      new Request("http://localhost/api/v1/atenciones-iniciales", {
        method: "POST",
        headers: authHeaders(token),
        body: JSON.stringify(body),
      }) as any
    );
  const actualizarAtencionApi = (id: string, body: any, token = tokenPrueba) =>
    actualizarAtencion(
      new Request(`http://localhost/api/v1/atenciones-iniciales/${id}`, {
        method: "PATCH",
        headers: authHeaders(token),
        body: JSON.stringify(body),
      }) as any,
      { params: Promise.resolve({ id }) }
    );

  const rAtencion = await crearAtencionApi({
    cliente: "  Ana Pérez  ",
    cedula: "12345678",
    materia: "laboral",
    asunto: "Despido sin justa causa",
    hechos: "Relato de prueba",
  });
  const dAtencion = await rAtencion.json();
  const atencionId = String(dAtencion.atencion?.id || "");
  ok(
    rAtencion.status === 201 &&
      dAtencion.atencion?.decision === "pendiente" &&
      dAtencion.atencion?.cliente === "Ana Pérez" &&
      !!atencionId,
    "api atención inicial: registra la consulta como pendiente"
  );

  const rAtencionMala = await crearAtencionApi({
    cliente: "Ana Pérez",
    cedula: "12",
    asunto: "Despido sin justa causa",
  });
  ok(rAtencionMala.status === 400, "api atención inicial: valida la cédula");

  const rSinExpediente = await actualizarAtencionApi(atencionId, { decision: "aceptada" });
  ok(
    rSinExpediente.status === 400 && (await rSinExpediente.json()).error === "SIN_EXPEDIENTE",
    "api atención inicial: no acepta el caso sin expediente"
  );

  const rExpediente = await crearExpediente(
    new Request("http://localhost/api/v1/expedientes", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        numero: "EXP-TEST-001",
        cliente: "Ana Pérez",
        asunto: "Despido sin justa causa",
      }),
    }) as any
  );
  const dExpediente = await rExpediente.json();
  const expedienteId = String(dExpediente.expediente?.id || "");
  ok(rExpediente.ok && !!expedienteId, "api expedientes: crea el expediente de prueba");

  const rAceptar = await actualizarAtencionApi(atencionId, {
    decision: "aceptada",
    expediente_id: expedienteId,
  });
  const dAceptar = await rAceptar.json();
  ok(
    rAceptar.status === 200 &&
      dAceptar.atencion?.decision === "aceptada" &&
      dAceptar.atencion?.expediente_id === expedienteId &&
      dAceptar.atencion?.numero_expediente === "EXP-TEST-001",
    "api atención inicial: acepta el caso y lo vincula al expediente"
  );

  const rConflicto = await crearAtencionApi({
    cliente: "Carlos Ruiz",
    asunto: "Reclamación laboral",
    conflicto_interes: true,
    detalle_conflicto: "Cliente anterior con el mismo empleador",
  });
  const dConflicto = await rConflicto.json();
  const rConflictoAceptar = await actualizarAtencionApi(String(dConflicto.atencion?.id || ""), {
    decision: "aceptada",
    expediente_id: expedienteId,
  });
  const dConflictoAceptar = await rConflictoAceptar.json();
  ok(
    rConflictoAceptar.status === 409 && dConflictoAceptar.error === "CONFLICTO_INTERES",
    "api atención inicial: no acepta un caso con conflicto de interés"
  );

  const rAtencionOtro = await actualizarAtencionApi(
    atencionId,
    { decision: "rechazada", motivo_decision: "No corresponde" },
    generateToken("ab-otro", "otro@example.com")
  );
  ok(rAtencionOtro.status === 404, "api atención inicial: cada abogado solo ve sus propias consultas");

  const rListaAtenciones = await listarAtenciones(
    new Request("http://localhost/api/v1/atenciones-iniciales", { headers: authHeaders() }) as any
  );
  const dListaAtenciones = await rListaAtenciones.json();
  ok(
    rListaAtenciones.ok && dListaAtenciones.atenciones?.length === 2,
    "api atención inicial: lista las consultas del abogado"
  );

  const rCierre = await crearCierre(
    new Request("http://localhost/api/v1/cierres", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        expediente_id: expedienteId,
        fecha_cierre: "2026-12-20",
        resultado: "conciliacion",
        observaciones: "Acuerdo firmado",
      }),
    }) as any
  );
  const dCierre = await rCierre.json();
  const expCerrado = await db.execute({
    sql: "SELECT estado FROM expedientes WHERE id = ?",
    args: [expedienteId],
  });
  ok(
    rCierre.status === 200 &&
      dCierre.cierre?.resultado === "conciliacion" &&
      String(expCerrado.rows[0]?.estado) === "cerrado",
    "api cierres: registra el cierre y marca el expediente como cerrado"
  );

  const rCierreMalo = await crearCierre(
    new Request("http://localhost/api/v1/cierres", {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({
        expediente_id: expedienteId,
        fecha_cierre: "2026-02-31",
        resultado: "conciliacion",
      }),
    }) as any
  );
  ok(rCierreMalo.status === 400, "api cierres: valida la fecha de cierre");

  const rListaCierres = await listarCierres(
    new Request("http://localhost/api/v1/cierres", { headers: authHeaders() }) as any
  );
  const dListaCierres = await rListaCierres.json();
  ok(
    rListaCierres.ok &&
      dListaCierres.cierres?.some(
        (c: any) => c.expediente_id === expedienteId && c.numero === "EXP-TEST-001"
      ),
    "api cierres: lista el cierre con los datos del expediente"
  );

  const rReabrir = await reabrirCaso(
    new Request(`http://localhost/api/v1/cierres?expediente_id=${expedienteId}`, {
      method: "DELETE",
      headers: authHeaders(),
    }) as any
  );
  const expReabierto = await db.execute({
    sql: "SELECT estado FROM expedientes WHERE id = ?",
    args: [expedienteId],
  });
  const cierreBorrado = await db.execute({
    sql: "SELECT COUNT(*) AS c FROM expedientes_cierres WHERE expediente_id = ?",
    args: [expedienteId],
  });
  ok(
    rReabrir.status === 200 &&
      String(expReabierto.rows[0]?.estado) === "activo" &&
      Number(cierreBorrado.rows[0]?.c) === 0,
    "api cierres: reabre el expediente y borra el registro de cierre"
  );

  // En Windows el archivo puede seguir bloqueado: se ignora si no se puede borrar
  try {
    fs.rmSync(dbFile, { force: true });
  } catch {}
  console.log(fallos === 0 ? "\nTodas las pruebas pasaron." : `\n${fallos} prueba(s) fallaron.`);
  process.exit(fallos === 0 ? 0 : 1);
}
main();
