// =====================================================================
// Importa sentencias de la Corte Suprema, el Consejo de Estado u otras
// corporaciones desde un CSV que llenas a mano (o con un abogado) a partir
// de las relatorías oficiales. La columna url_fuente es OBLIGATORIA.
//
// Formato (separador ; y primera fila de encabezados):
//   numero;corte;sala;fecha;magistrado;asunto;extracto;decision;url_fuente
//   SL1456-2018;Corte Suprema de Justicia;Casación Laboral;2018-05-15;...;https://...
//
// Uso:  npm run importar:sentencias -- --archivo=data/sentencias-csj.csv [--insertar]
// =====================================================================
import fs from "fs";
import { dbScripts, argumento } from "./lib/db";

function normalizarNumero(t: string): string | null {
  const s = t.trim().toUpperCase();
  const cc = s.match(/^(SU|T|C|A)\s*-?\s*(\d{1,4})\s*(?:\/|-|DE\s+)\s*(\d{2}|\d{4})$/);
  if (cc) return `${cc[1]}-${String(Number(cc[2])).padStart(3, "0")}/${cc[3].length === 4 ? cc[3].slice(2) : cc[3]}`;
  const csj = s.match(/^(SL|SC|SP|STC|STL|STP|AL|AC|AP)\s*-?\s*(\d{1,5})\s*(?:-|DE\s+)\s*(\d{4})$/);
  if (csj) return `${csj[1]}${Number(csj[2])}-${csj[3]}`;
  if (/^\d{5}-\d{2}-\d{2}-\d{3}-\d{4}-\d{5}-\d{2}$/.test(s)) return s; // radicado Consejo de Estado
  return null;
}

async function main() {
  const archivo = argumento("archivo");
  const insertar = argumento("insertar") === "true";
  if (!archivo || !fs.existsSync(archivo)) {
    console.log("Uso: npm run importar:sentencias -- --archivo=data/mi-archivo.csv [--insertar]");
    process.exit(1);
  }
  const lineas = fs.readFileSync(archivo, "utf8").split(/\r?\n/).filter((l) => l.trim());
  const cab = lineas.shift()!.split(";").map((c) => c.trim().toLowerCase());
  const filas = lineas.map((l) => {
    const v = l.split(";");
    return Object.fromEntries(cab.map((c, i) => [c, (v[i] || "").trim()]));
  });

  const validas: any[] = [];
  for (const [i, f] of filas.entries()) {
    const numero = normalizarNumero(f.numero || "");
    const errores = [];
    if (!numero) errores.push("número con formato no reconocido");
    if (!/^https?:\/\//.test(f.url_fuente || "")) errores.push("falta url_fuente");
    if (!f.corte) errores.push("falta corte");
    if (errores.length) console.log(`⛔ Fila ${i + 2}: ${errores.join(", ")}`);
    else validas.push({ ...f, numero });
  }
  console.log(`${validas.length} filas válidas de ${filas.length}`);
  if (!insertar) return console.log("(modo revisión: agrega --insertar para guardar en la base)");

  const db = dbScripts();
  for (const s of validas) {
    await db.execute({
      sql: `INSERT INTO sentencias (id, numero, corte, sala, fecha, magistrado, asunto, extracto, decision, url_fuente, verificado)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)
            ON CONFLICT (numero) DO UPDATE SET corte = excluded.corte, sala = excluded.sala, fecha = excluded.fecha,
              magistrado = excluded.magistrado, asunto = excluded.asunto, extracto = excluded.extracto,
              decision = excluded.decision, url_fuente = excluded.url_fuente, verificado = 0`,
      args: [
        `s-${s.numero.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        s.numero, s.corte, s.sala || "", s.fecha || "", s.magistrado || "",
        s.asunto || "", s.extracto || "", s.decision || "", s.url_fuente,
      ],
    });
  }
  console.log(`🗄️ ${validas.length} sentencias insertadas/actualizadas (pendientes de revision legal, verificado = 0)`);
}

main();
