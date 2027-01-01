import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AlertTriangle, Info } from "lucide-react";
import MarcoFicha from "@/components/jurisprudencia/MarcoFicha";
import TextoNorma from "@/components/jurisprudencia/TextoNorma";
import { obtenerFilaInventario } from "@/lib/jurisprudencia/datos";
import { obtenerDocumentoNorma, type DocumentoNorma } from "@/lib/jurisprudencia/normas";
import { etiquetaNorma, formatearMateria } from "@/lib/jurisprudencia/texto";
import styles from "@/components/jurisprudencia/jurisprudencia.module.css";

export const dynamic = "force-dynamic";

// Solo acepta dígitos completos: "12abc" y "1e3" se rechazan en lugar de convertirse.
function parsearNumero(n: string): number | null {
  if (!/^\d+$/.test(n)) return null;
  const numero = Number.parseInt(n, 10);
  return Number.isSafeInteger(numero) && numero >= 1 ? numero : null;
}

function visible(valor: string | undefined | null): string {
  const texto = String(valor ?? "").trim();
  if (!texto || texto === "NULL") return "";
  return texto;
}

function referenciaSuin(fuente: string | undefined): string {
  const texto = visible(fuente);
  if (!texto) return "";
  const coincidencia = /[?&]id=(\d+)/i.exec(texto);
  return coincidencia ? `SUIN-Juriscol, documento ${coincidencia[1]}` : texto;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ n: string }>;
}): Promise<Metadata> {
  const { n } = await params;
  const numero = parsearNumero(n);
  if (numero === null) return { title: "Norma no encontrada | Jurisprudencia | IAbogados" };
  try {
    const fila = await obtenerFilaInventario(numero);
    if (!fila) return { title: "Norma no encontrada | Jurisprudencia | IAbogados" };
    const etiqueta = etiquetaNorma(fila);
    return {
      title: `${etiqueta} | Jurisprudencia | IAbogados`,
      description: `Texto completo y datos de la norma ${etiqueta} en el inventario legislativo de SUIN-Juriscol.`,
    };
  } catch {
    return { title: "Norma | Jurisprudencia | IAbogados" };
  }
}

export default async function NormaInventarioPage({
  params,
}: {
  params: Promise<{ n: string }>;
}) {
  const { n } = await params;
  const numero = parsearNumero(n);
  if (numero === null) notFound();

  const fila = await obtenerFilaInventario(numero);
  if (!fila) notFound();

  let documento: DocumentoNorma | null = null;
  let errorDocumento = false;
  if (fila.documento_id) {
    try {
      documento = await obtenerDocumentoNorma(fila.documento_id);
    } catch {
      errorDocumento = true;
    }
  }

  const etiqueta = etiquetaNorma(fila);
  const metadatos = documento?.metadatos ?? {};
  const tituloOficial = visible(metadatos.title);
  const subtitulo = [tituloOficial, visible(metadatos.department || fila.entidad)]
    .filter(Boolean)
    .join(" · ");

  const datos: { etiqueta: string; valor: string }[] = [];
  const agregarDato = (etiquetaDato: string, valor: string) => {
    if (valor) datos.push({ etiqueta: etiquetaDato, valor });
  };

  agregarDato("Tipo", [visible(fila.tipo), visible(fila.subtipo)].filter(Boolean).join(" · "));
  agregarDato("Número", visible(fila.numero));
  agregarDato("Año", visible(fila.anio));
  agregarDato("Entidad", visible(metadatos.department) || visible(fila.entidad));
  agregarDato("Vigencia", visible(metadatos.document_status_raw) || visible(fila.vigencia));
  agregarDato("Sector", visible(metadatos.sector) || visible(fila.sector));
  agregarDato("Materia", formatearMateria(fila.materia).replace(/^—$/, ""));
  agregarDato("Artículos", visible(fila.articulos));
  agregarDato("Publicación", visible(metadatos.publication_date));
  agregarDato("Diario Oficial", visible(metadatos.gazette_reference));
  agregarDato("Última actualización del texto", visible(metadatos.last_updated));
  agregarDato("Modificaciones registradas", visible(metadatos.modification_count));
  agregarDato("Identificador del documento", visible(fila.documento_id));
  agregarDato("Registro en el inventario", `#${fila.n}`);

  const referenciaOrigen = referenciaSuin(metadatos.source);

  return (
    <MarcoFicha
      volverHref="/dashboard/jurisprudencia?tab=inventario"
      volverTexto="Volver al inventario"
      etiqueta={visible(fila.tipo) || "Norma"}
      titulo={etiqueta}
      subtitulo={subtitulo || "Norma del inventario legislativo de SUIN-Juriscol"}
    >
      <div className={styles.fichaRejilla}>
        <div className={styles.fichaColumna}>
          <section className={`${styles.fichaPanel} ${styles.normaPanel}`}>
            <h2 className={styles.fichaPanelTitulo}>Texto de la norma</h2>
            {documento ? (
              <TextoNorma contenido={documento.cuerpo} />
            ) : errorDocumento ? (
              <div className={styles.avisoError}>
                <AlertTriangle size={17} aria-hidden="true" />
                <p>
                  No se pudo cargar el texto completo de esta norma en este momento. Actualiza la página
                  para reintentar; los datos del registro se conservan en el panel lateral.
                </p>
              </div>
            ) : (
              <div className={styles.aviso}>
                <Info size={17} aria-hidden="true" />
                <p>
                  El texto completo de esta norma no está disponible en la base de textos de IAbogados.
                  Se muestran los datos del registro del inventario de SUIN-Juriscol; no se enlaza a
                  documentos caídos ni a búsquedas genéricas.
                </p>
              </div>
            )}
          </section>
        </div>

        <aside className={styles.fichaColumna}>
          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Datos de la norma</h2>
            <dl className={styles.fichaDatosLista}>
              {datos.map((dato) => (
                <div key={dato.etiqueta} className={styles.fichaDato}>
                  <dt className={styles.fichaDatoLabel}>{dato.etiqueta}</dt>
                  <dd className={styles.fichaDatoValor}>{dato.valor}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Procedencia y verificación</h2>
            <dl className={styles.fichaDatosLista}>
              {referenciaOrigen ? (
                <div className={styles.fichaDato}>
                  <dt className={styles.fichaDatoLabel}>Referencia de origen</dt>
                  <dd className={styles.fichaDatoValor}>{referenciaOrigen}</dd>
                </div>
              ) : null}
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Fuente del texto</dt>
                <dd className={styles.fichaDatoValor}>
                  Repositorio abierto de legislación colombiana (legalize-co), texto consolidado a
                  partir de SUIN-Juriscol.
                </dd>
              </div>
            </dl>
            <p className={styles.normaNotaProcedencia}>
              El texto se ofrece para consulta y puede contener anotaciones de reformas o vigencia.
              Verifica siempre la edición oficial y la vigencia de la norma antes de citarla.
            </p>
          </section>
        </aside>
      </div>
    </MarcoFicha>
  );
}