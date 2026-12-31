import type { ReactNode } from "react";
import styles from "./jurisprudencia.module.css";

type Bloque =
  | { tipo: "heading"; nivel: number; texto: string }
  | { tipo: "parrafo"; texto: string }
  | { tipo: "lista"; ordenada: boolean; items: string[] }
  | { tipo: "tabla"; filas: string[][] }
  | { tipo: "cita"; texto: string }
  | { tipo: "separador" };

function esUrlSegura(url: string): boolean {
  return /^(https?:\/\/|mailto:)/i.test(url);
}

function esUrlSuin(url: string): boolean {
  return /^https?:\/\/(?:www\.)?suin-juriscol\.gov\.co(?:\/|$)/i.test(url);
}

function renderInline(texto: string, claveBase: string, profundidad = 0): ReactNode[] {
  if (profundidad > 12) return [texto];

  const nodos: ReactNode[] = [];
  let buffer = "";
  let i = 0;
  let contador = 0;

  const empujarTexto = () => {
    if (!buffer) return;
    nodos.push(buffer);
    buffer = "";
  };
  const siguienteClave = () => `${claveBase}-${contador++}`;

  while (i < texto.length) {
    const actual = texto[i];

    if (actual === "[") {
      const cierreEtiqueta = texto.indexOf("](", i + 1);
      if (cierreEtiqueta !== -1) {
        const finUrl = texto.indexOf(")", cierreEtiqueta + 2);
        if (finUrl !== -1) {
          const etiqueta = texto.slice(i + 1, cierreEtiqueta);
          const url = texto.slice(cierreEtiqueta + 2, finUrl).trim().split(/\s+/)[0] ?? "";
          empujarTexto();
          if (esUrlSegura(url) && !esUrlSuin(url)) {
            nodos.push(
              <a
                key={siguienteClave()}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {renderInline(etiqueta, `${claveBase}-e${contador}`, profundidad + 1)}
              </a>
            );
          } else {
            nodos.push(
              <span key={siguienteClave()}>
                {renderInline(etiqueta, `${claveBase}-e${contador}`, profundidad + 1)}
              </span>
            );
          }
          i = finUrl + 1;
          continue;
        }
      }
    }

    if (texto.startsWith("***", i)) {
      const cierre = texto.indexOf("***", i + 3);
      if (cierre > i + 3) {
        empujarTexto();
        const contenido = texto.slice(i + 3, cierre);
        nodos.push(
          <strong key={siguienteClave()}>
            <em>{renderInline(contenido, `${claveBase}-bi${contador}`, profundidad + 1)}</em>
          </strong>
        );
        i = cierre + 3;
        continue;
      }
    }

    if (texto.startsWith("**", i)) {
      const cierre = texto.indexOf("**", i + 2);
      if (cierre > i + 2) {
        empujarTexto();
        const contenido = texto.slice(i + 2, cierre);
        nodos.push(
          <strong key={siguienteClave()}>
            {renderInline(contenido, `${claveBase}-b${contador}`, profundidad + 1)}
          </strong>
        );
        i = cierre + 2;
        continue;
      }
    }

    if (texto.startsWith("__", i)) {
      const cierre = texto.indexOf("__", i + 2);
      if (cierre > i + 2) {
        empujarTexto();
        const contenido = texto.slice(i + 2, cierre);
        nodos.push(
          <strong key={siguienteClave()}>
            {renderInline(contenido, `${claveBase}-b${contador}`, profundidad + 1)}
          </strong>
        );
        i = cierre + 2;
        continue;
      }
    }

    if (actual === "*" && texto[i + 1] !== "*") {
      const cierre = texto.indexOf("*", i + 1);
      if (cierre > i + 1 && texto[cierre + 1] !== "*" && texto[cierre - 1] !== "*") {
        empujarTexto();
        const contenido = texto.slice(i + 1, cierre);
        nodos.push(
          <em key={siguienteClave()}>
            {renderInline(contenido, `${claveBase}-i${contador}`, profundidad + 1)}
          </em>
        );
        i = cierre + 1;
        continue;
      }
    }

    if (actual === "_" && texto[i + 1] !== "_") {
      const anterior = i === 0 ? "" : texto[i - 1];
      const siguiente = texto[i + 1] ?? "";
      if (!/[A-Za-z0-9]/.test(anterior) && siguiente && !/\s/.test(siguiente)) {
        const cierre = texto.indexOf("_", i + 1);
        if (
          cierre > i + 1 &&
          texto[cierre + 1] !== "_" &&
          !/[A-Za-z0-9]/.test(texto[cierre + 1] ?? "")
        ) {
          empujarTexto();
          const contenido = texto.slice(i + 1, cierre);
          nodos.push(
            <em key={siguienteClave()}>
              {renderInline(contenido, `${claveBase}-i${contador}`, profundidad + 1)}
            </em>
          );
          i = cierre + 1;
          continue;
        }
      }
    }

    buffer += actual;
    i += 1;
  }

  empujarTexto();
  return nodos;
}

function parsearFilaTabla(linea: string): string[] {
  let limpia = linea.trim();
  if (limpia.startsWith("|")) limpia = limpia.slice(1);
  if (limpia.endsWith("|")) limpia = limpia.slice(0, -1);
  return limpia.split("|").map((celda) => celda.trim());
}

function esSeparadorTabla(celdas: string[]): boolean {
  return celdas.length > 0 && celdas.every((celda) => /^:?-+:?$/.test(celda));
}

function esInicioBloque(linea: string): boolean {
  const recortada = linea.trim();
  return (
    recortada.startsWith("|") ||
    recortada.startsWith(">") ||
    /^#{1,6}\s+/.test(linea) ||
    /^\s*[-*+]\s+/.test(linea) ||
    /^\s*\d+[.)]\s+/.test(linea) ||
    /^([-*_])(?:\s*\1){2,}$/.test(recortada)
  );
}

function parsearBloques(cuerpo: string): Bloque[] {
  const lineas = cuerpo.replace(/\r\n?/g, "\n").split("\n");
  const bloques: Bloque[] = [];
  let i = 0;
  let primerBloque = true;

  while (i < lineas.length) {
    const linea = lineas[i];
    const recortada = linea.trim();

    if (!recortada) {
      i += 1;
      continue;
    }

    const encabezado = /^(#{1,6})\s+(.*)$/.exec(linea);
    if (encabezado) {
      const nivel = encabezado[1].length;
      const texto = encabezado[2].trim();
      if (!(primerBloque && nivel === 1)) {
        bloques.push({ tipo: "heading", nivel, texto });
      }
      primerBloque = false;
      i += 1;
      continue;
    }

    if (/^([-*_])(?:\s*\1){2,}$/.test(recortada)) {
      bloques.push({ tipo: "separador" });
      primerBloque = false;
      i += 1;
      continue;
    }

    if (recortada.startsWith("|")) {
      const filas: string[][] = [];
      while (i < lineas.length && lineas[i].trim().startsWith("|")) {
        const celdas = parsearFilaTabla(lineas[i]);
        if (!esSeparadorTabla(celdas)) filas.push(celdas);
        i += 1;
      }
      if (filas.length > 0) {
        bloques.push({ tipo: "tabla", filas });
        primerBloque = false;
      }
      continue;
    }

    if (recortada.startsWith(">")) {
      const partes: string[] = [];
      while (i < lineas.length && lineas[i].trim().startsWith(">")) {
        partes.push(lineas[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      bloques.push({ tipo: "cita", texto: partes.join("\n") });
      primerBloque = false;
      continue;
    }

    const itemLista = /^\s*[-*+]\s+(.*)$/.exec(linea);
    if (itemLista) {
      const items: string[] = [];
      while (i < lineas.length) {
        const coincidencia = /^\s*[-*+]\s+(.*)$/.exec(lineas[i]);
        if (coincidencia) {
          items.push(coincidencia[1]);
          i += 1;
          continue;
        }
        if (
          items.length > 0 &&
          lineas[i].trim() &&
          /^\s+/.test(lineas[i]) &&
          !esInicioBloque(lineas[i])
        ) {
          items[items.length - 1] = `${items[items.length - 1]} ${lineas[i].trim()}`;
          i += 1;
          continue;
        }
        break;
      }
      bloques.push({ tipo: "lista", ordenada: false, items });
      primerBloque = false;
      continue;
    }

    const itemNumerado = /^\s*\d+[.)]\s+(.*)$/.exec(linea);
    if (itemNumerado) {
      const items: string[] = [];
      while (i < lineas.length) {
        const coincidencia = /^\s*\d+[.)]\s+(.*)$/.exec(lineas[i]);
        if (coincidencia) {
          items.push(coincidencia[1]);
          i += 1;
          continue;
        }
        if (
          items.length > 0 &&
          lineas[i].trim() &&
          /^\s+/.test(lineas[i]) &&
          !esInicioBloque(lineas[i])
        ) {
          items[items.length - 1] = `${items[items.length - 1]} ${lineas[i].trim()}`;
          i += 1;
          continue;
        }
        break;
      }
      bloques.push({ tipo: "lista", ordenada: true, items });
      primerBloque = false;
      continue;
    }

    const parrafo: string[] = [];
    while (i < lineas.length) {
      const actual = lineas[i];
      if (!actual.trim()) break;
      if (parrafo.length > 0 && esInicioBloque(actual)) break;
      parrafo.push(actual.trimEnd());
      i += 1;
    }
    if (parrafo.length > 0) {
      bloques.push({ tipo: "parrafo", texto: parrafo.join("\n") });
      primerBloque = false;
    }
  }

  return bloques;
}

function renderizarCelda(texto: string, clave: string): ReactNode {
  return renderInline(texto, clave);
}

export default function TextoNorma({ contenido }: { contenido: string }) {
  const bloques = parsearBloques(contenido);

  return (
    <div className={styles.normaContenido}>
      {bloques.map((bloque, indice) => {
        const clave = `n${indice}`;

        if (bloque.tipo === "heading") {
          const nivel = Math.min(6, Math.max(2, bloque.nivel)) as 2 | 3 | 4 | 5 | 6;
          const Etiqueta = `h${nivel}` as "h2" | "h3" | "h4" | "h5" | "h6";
          return <Etiqueta key={clave}>{renderInline(bloque.texto, clave)}</Etiqueta>;
        }

        if (bloque.tipo === "parrafo") {
          return <p key={clave}>{renderInline(bloque.texto, clave)}</p>;
        }

        if (bloque.tipo === "lista") {
          const Lista = bloque.ordenada ? "ol" : "ul";
          return (
            <Lista key={clave}>
              {bloque.items.map((item, indiceItem) => (
                <li key={`${clave}-${indiceItem}`}>
                  {renderInline(item, `${clave}-${indiceItem}`)}
                </li>
              ))}
            </Lista>
          );
        }

        if (bloque.tipo === "tabla") {
          const totalColumnas = Math.max(
            1,
            ...bloque.filas.map((fila) => fila.length)
          );
          const encabezado = bloque.filas[0] ?? [];
          const cuerpoFilas = bloque.filas.slice(1);
          const normalizarFila = (fila: string[]) =>
            Array.from({ length: totalColumnas }, (_, indiceColumna) => fila[indiceColumna] ?? "");
          return (
            <div key={clave} className={styles.normaTablaScroll}>
              <table className={styles.normaTabla}>
                <thead>
                  <tr>
                    {normalizarFila(encabezado).map((celda, indiceCelda) => (
                      <th key={`${clave}-h-${indiceCelda}`} scope="col">
                        {renderizarCelda(celda, `${clave}-h-${indiceCelda}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                {cuerpoFilas.length > 0 ? (
                  <tbody>
                    {cuerpoFilas.map((fila, indiceFila) => (
                      <tr key={`${clave}-r-${indiceFila}`}>
                        {normalizarFila(fila).map((celda, indiceCelda) => (
                          <td key={`${clave}-r-${indiceFila}-${indiceCelda}`}>
                            {renderizarCelda(celda, `${clave}-r-${indiceFila}-${indiceCelda}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                ) : null}
              </table>
            </div>
          );
        }

        if (bloque.tipo === "cita") {
          return (
            <blockquote key={clave}>
              <p>{renderInline(bloque.texto, clave)}</p>
            </blockquote>
          );
        }

        return <hr key={clave} />;
      })}
    </div>
  );
}
