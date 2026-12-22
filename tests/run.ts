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

  // En Windows el archivo puede seguir bloqueado: se ignora si no se puede borrar
  try {
    fs.rmSync(dbFile, { force: true });
  } catch {}
  console.log(fallos === 0 ? "\nTodas las pruebas pasaron." : `\n${fallos} prueba(s) fallaron.`);
  process.exit(fallos === 0 ? 0 : 1);
}
main();
