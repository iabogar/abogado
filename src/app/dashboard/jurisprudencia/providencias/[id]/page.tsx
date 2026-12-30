import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download, ExternalLink, FileText } from "lucide-react";
import MarcoFicha from "@/components/jurisprudencia/MarcoFicha";
import { PROVIDENCIAS, obtenerProvidencia } from "@/lib/jurisprudencia/datos";
import { resumirTexto } from "@/lib/jurisprudencia/texto";
import styles from "@/components/jurisprudencia/jurisprudencia.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return PROVIDENCIAS.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const p = obtenerProvidencia(id);
  if (!p) return { title: "Providencia no encontrada | IAbogados" };
  return {
    title: `${p.tipo_titulo} ${p.numero} | Jurisprudencia | IAbogados`,
    description: resumirTexto(p.decision, 160) || `Ficha de la providencia ${p.numero} de la Corte Constitucional.`,
  };
}

export default async function ProvidenciaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const p = obtenerProvidencia(id);
  if (!p) notFound();

  const titulo = `${p.tipo_titulo} ${p.numero}`;
  const subtitulo = `${p.fuente}${p.expediente ? ` · Expediente / referencia ${p.expediente}` : ""}`;

  return (
    <MarcoFicha
      volverHref="/dashboard/jurisprudencia?tab=providencias"
      volverTexto="Volver a Jurisprudencia"
      etiqueta={p.tipo_titulo}
      titulo={titulo}
      subtitulo={subtitulo}
      acciones={
        <>
          <a
            href={p.url_oficial}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.botonPrimario}
          >
            Documento oficial <ExternalLink size={14} aria-hidden="true" />
          </a>
          <Link
            href="/dashboard/jurisprudencia/documentos/reporte-corte-constitucional-2026-12-25"
            className={styles.botonSecundario}
          >
            <FileText size={14} aria-hidden="true" /> Reporte de búsqueda
          </Link>
          <a
            href="/jurisprudencia/reporte-corte-constitucional-2026-12-25.pdf"
            download
            className={styles.botonSecundario}
          >
            <Download size={14} aria-hidden="true" /> Descargar PDF
          </a>
        </>
      }
    >
      <div className={styles.fichaRejilla}>
        <div className={styles.fichaColumna}>
          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Decisión</h2>
            {p.decision ? (
              <p className={styles.textoDecision}>{p.decision}</p>
            ) : (
              <p className={styles.textoLibre}>
                La decisión no está transcrita en el reporte de búsqueda. Consulta el documento oficial en la
                relatoría de la Corte Constitucional.
              </p>
            )}
          </section>

          {(p.derechos || p.derechos_invocados || p.instancias) && (
            <section className={styles.fichaPanel}>
              <h2 className={styles.fichaPanelTitulo}>Derechos e instancias</h2>
              <dl className={styles.fichaDatosLista}>
                {p.derechos_invocados && (
                  <div className={styles.fichaDato}>
                    <dt className={styles.fichaDatoLabel}>Derechos invocados</dt>
                    <dd className={styles.fichaDatoValor}>{p.derechos_invocados}</dd>
                  </div>
                )}
                {p.derechos && (
                  <div className={styles.fichaDato}>
                    <dt className={styles.fichaDatoLabel}>Derechos protegidos</dt>
                    <dd className={styles.fichaDatoValor}>{p.derechos}</dd>
                  </div>
                )}
                {p.instancias && (
                  <div className={styles.fichaDato}>
                    <dt className={styles.fichaDatoLabel}>Instancias inferiores</dt>
                    <dd className={styles.fichaDatoValor}>{p.instancias}</dd>
                  </div>
                )}
              </dl>
            </section>
          )}
        </div>

        <aside className={styles.fichaColumna}>
          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Datos de la providencia</h2>
            <dl className={styles.fichaDatosLista}>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Tipo</dt>
                <dd className={styles.fichaDatoValor}>{p.tipo_titulo}</dd>
              </div>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Número</dt>
                <dd className={styles.fichaDatoValor}>{p.numero}</dd>
              </div>
              {p.numero_oficial && p.numero_oficial !== p.numero && (
                <div className={styles.fichaDato}>
                  <dt className={styles.fichaDatoLabel}>Número oficial</dt>
                  <dd className={styles.fichaDatoValor}>{p.numero_oficial}</dd>
                </div>
              )}
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Expediente / referencia</dt>
                <dd className={styles.fichaDatoValor}>{p.expediente || p.referencia || "—"}</dd>
              </div>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Fecha de la providencia</dt>
                <dd className={styles.fichaDatoValor}>{p.fecha || "—"}</dd>
              </div>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Fecha de publicación</dt>
                <dd className={styles.fichaDatoValor}>{p.fecha_publicacion || "—"}</dd>
              </div>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Ponente</dt>
                <dd className={styles.fichaDatoValor}>{p.ponente || "—"}</dd>
              </div>
              {p.sala && (
                <div className={styles.fichaDato}>
                  <dt className={styles.fichaDatoLabel}>Sala</dt>
                  <dd className={styles.fichaDatoValor}>{p.sala}</dd>
                </div>
              )}
              {p.actuacion && (
                <div className={styles.fichaDato}>
                  <dt className={styles.fichaDatoLabel}>Tipo de actuación</dt>
                  <dd className={styles.fichaDatoValor}>{p.actuacion}</dd>
                </div>
              )}
              {p.relatoria_id && (
                <div className={styles.fichaDato}>
                  <dt className={styles.fichaDatoLabel}>Identificación de relatoría</dt>
                  <dd className={styles.fichaDatoValor}>{p.relatoria_id}</dd>
                </div>
              )}
              {p.fecha_actualizacion && (
                <div className={styles.fichaDato}>
                  <dt className={styles.fichaDatoLabel}>Última actualización</dt>
                  <dd className={styles.fichaDatoValor}>{p.fecha_actualizacion}</dd>
                </div>
              )}
            </dl>
          </section>

          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Fuente y acceso</h2>
            <dl className={styles.fichaDatosLista}>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Fuente</dt>
                <dd className={styles.fichaDatoValor}>{p.fuente}</dd>
              </div>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Enlace oficial</dt>
                <dd className={styles.fichaDatoValor}>
                  <a
                    href={p.url_oficial}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.botonSecundario}
                  >
                    Abrir en la relatoría <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>
            <p className={styles.textoLibre} style={{ marginTop: 12, fontSize: 11.5, opacity: 0.72 }}>
              El texto de la decisión corresponde al reporte de consulta del 25/12/2026. Para el texto
              íntegro y oficial, consulta el enlace de la relatoría de la Corte Constitucional.
            </p>
          </section>
        </aside>
      </div>
    </MarcoFicha>
  );
}
