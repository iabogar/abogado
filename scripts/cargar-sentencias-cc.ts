// =====================================================================
// Carga de sentencias de la CORTE CONSTITUCIONAL desde su relatoría oficial.
// Solo entra a la base lo que la página oficial devuelve: si la sentencia no
// existe (404), se descarta. Así no se cuela ninguna cita inventada.
//
// Uso:
//   npm run cargar:sentencias                       → usa data/sentencias-cc.txt (una por línea)
//   npm run cargar:sentencias -- --numeros="T-760/08,C-590/05"
//   agrega --insertar para guardar en Turso (sin él, solo genera data/sentencias-cc.json)
// =====================================================================
import fs from "fs";
import { descargar, htmlATexto } from "./lib/html";
import { dbScripts, argumento, pausa } from "./lib/db";

function normalizar(n: string): { numero: string; url: string } | null {
  const m = n.trim().toUpperCase().match(/^(SU|T|C|A)\s*-?\s*(\d{1,4})\s*(?:\/|-|DE\s+)\s*(\d{2}|\d{4})$/);
  if (!m) return null;
  const anio2 = m[3].length === 4 ? m[3].slice(2) : m[3];
  const anio4 = m[3].length === 4 ? m[3] : (Number(anio2) >= 92 ? "19" : "20") + anio2;
  const num = String(Number(m[2])).padStart(3, "0");
  return {
    numero: `${m[1]}-${num}/${anio2}`,
    url: `https://www.corteconstitucional.gov.co/relatoria/${anio4}/${m[1]}-${num}-${anio2}.htm`,
  };
}

function extraer(texto: string) {
  const magistrado =
    texto.match(/Magistrad[oa]s?\s+(?:Ponente|Sustanciador[a]?)s?\s*:?\s*\n?\s*([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ .]{5,80})/)?.[1]?.trim() || "";
  const fecha = texto.match(/Bogot[áa],?\s*D\.?\s?C\.?,?\s*([^\n]{5,160}?\(\d{4}\))/)?.[1]?.trim() || "";
  const iRef = texto.search(/\n\s*Referencia\s*:/i);
  const cabecera = iRef > 0 ? texto.slice(0, iRef) : texto.slice(0, 3000);
  const temas = cabecera
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 8 && /^[A-ZÁÉÍÓÚÑ0-9 ,()\-–.]+$/.test(l.split("-")[0] || "") && l.includes("-"))
    .slice(0, 25)
    .join("\n");
  const iSintesis = texto.search(/S[ÍI]NTESIS DE LA DECISI[ÓO]N/i);
  const sintesis = iSintesis >= 0 ? texto.slice(iSintesis, iSintesis + 2500) : "";
  const iResuelve = texto.search(/\n\s*RESUELVE\s*:?\s*\n/i);
  const decision = iResuelve >= 0 ? texto.slice(iResuelve, iResuelve + 1500).trim() : "";
  return { magistrado, fecha, temas, sintesis, decision };
}

async function main() {
  const insertar = argumento("insertar") === "true";
  const lista = (argumento("numeros") || (fs.existsSync("data/sentencias-cc.txt") ? fs.readFileSync("data/sentencias-cc.txt", "utf8") : ""))
    .split(/[\n,]/)
    .map((s) => s.replace(/#.*/, "").trim())
    .filter(Boolean);
  if (lista.length === 0) {
    console.log("No hay sentencias para cargar. Edita data/sentencias-cc.txt o usa --numeros=...");
    process.exit(1);
  }

  const cargadas: any[] = [];
  const descartadas: string[] = [];
  for (const item of lista) {
    const n = normalizar(item);
    if (!n) {
      descartadas.push(`${item} (formato no reconocido)`);
      continue;
    }
    try {
      const [, tipo, num, a2] = n.numero.match(/^([A-Z]+)-0*(\d+)\/(\d{2})$/)!;
      const patron = new RegExp(`${tipo}[\\s.-]*0*${num}\\s*(?:/|-|de)\\s*(?:19|20)?${a2}\\b`, "i");
      // Algunas sentencias antiguas de la Corte usan URL sin guion tras el tipo
      // (p. ej. SU090-00.htm en vez de SU-090-00.htm): se intenta como alternativa.
      const numPad = String(Number(num)).padStart(3, "0");
      const urlAlterna = n.url.replace(new RegExp(`/${tipo}-${numPad}-`), `/${tipo}${numPad}-`);
      const urls = urlAlterna !== n.url ? [n.url, urlAlterna] : [n.url];
      let texto = "";
      let urlUsada = n.url;
      for (const url of urls) {
        texto = htmlATexto(await descargar(url));
        if (patron.test(texto.slice(0, 6000))) {
          urlUsada = url;
          break;
        }
      }
      if (!patron.test(texto.slice(0, 6000))) {
        descartadas.push(`${n.numero} (la página no corresponde)`);
      } else {
        const d = extraer(texto);
        cargadas.push({ ...n, url: urlUsada, ...d });
        console.log(`✅ ${n.numero}  ${d.magistrado ? "· M.P. " + d.magistrado : ""}`);
      }
    } catch (e: any) {
      descartadas.push(`${n.numero} (${e.message})`);
      console.log(`⛔ ${n.numero}: ${e.message}`);
    }
    await pausa(1500);
  }

  fs.mkdirSync("data", { recursive: true });
  fs.writeFileSync("data/sentencias-cc.json", JSON.stringify({ cargadas, descartadas }, null, 2));
  console.log(`\n${cargadas.length} encontradas, ${descartadas.length} descartadas → data/sentencias-cc.json`);
  if (descartadas.length) console.log("Descartadas:\n - " + descartadas.join("\n - "));

  if (!insertar) {
    console.log("(modo revisión: agrega --insertar para guardar en la base)");
    return;
  }
  const db = dbScripts();
  for (const s of cargadas) {
    await db.execute({
      sql: `INSERT INTO sentencias (id, numero, corte, sala, fecha, magistrado, asunto, extracto, decision, url_fuente, verificado)
            VALUES (?, ?, 'Corte Constitucional', '', ?, ?, ?, ?, ?, ?, 0)
            ON CONFLICT (numero) DO UPDATE SET fecha = excluded.fecha, magistrado = excluded.magistrado,
              asunto = excluded.asunto, extracto = excluded.extracto, decision = excluded.decision, url_fuente = excluded.url_fuente`,
      args: [
        `cc-${s.numero.toLowerCase().replace(/\//g, "-")}`,
        s.numero,
        s.fecha,
        s.magistrado,
        s.temas.slice(0, 2000),
        (s.sintesis || s.temas).slice(0, 4000),
        s.decision.slice(0, 2000),
        s.url,
      ],
    });
  }
  console.log(`🗄️ ${cargadas.length} sentencias insertadas/actualizadas`);
}

main();
