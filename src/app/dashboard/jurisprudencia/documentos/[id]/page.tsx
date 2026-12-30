import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Database, Download, ExternalLink, FileText, Info } from "lucide-react";
import MarcoFicha from "@/components/jurisprudencia/MarcoFicha";
import {
  DOCUMENTOS,
  FUENTES,
  PROVIDENCIAS,
  obtenerDocumento,
} from "@/lib/jurisprudencia/datos";
import styles from "@/components/jurisprudencia/jurisprudencia.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return DOCUMENTOS.map((d) => ({ id: d.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const d = obtenerDocumento(id);
  if (!d) return { title: "Documento no encontrado | IAbogados" };
  return {
    title: `${d.titulo} | Documentos | IAbogados`,
    description: d.descripcion,
  };
}

export default async function DocumentoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const d = obtenerDocumento(id);
  if (!d) notFound();

  const esReporte = d.id === "reporte-corte-constitucional-2026-12-25";
  const esCatalogo = d.id === "catalogo-fuentes-juridicas-colombia";
  const esInventario = d.id === "inventario-suin-juriscol-parte-1";

  return (
    <MarcoFicha
      volverHref="/dashboard/jurisprudencia?tab=documentos"
      volverTexto="Volver a documentos"
      etiqueta={d.etiqueta}
      titulo={d.titulo}
      subtitulo={d.descripcion}
      acciones={
        <>
          <a
            href={d.archivo}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.botonPrimario}
          >
            Abrir PDF <ExternalLink size={14} aria-hidden="true" />
          </a>
          <a href={d.archivo} download className={styles.botonSecundario}>
            <Download size={14} aria-hidden="true" /> Descargar PDF
          </a>
        </>
      }
    >
      <div className={styles.fichaRejilla}>
        <div className={styles.fichaColumna}>
          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Vista del documento</h2>
            <div className={styles.visorMarco}>
              <iframe
                className={styles.visorIframe}
                src={`${d.archivo}#view=FitH`}
                title={d.titulo}
              />
              <div className={styles.visorAyuda}>
                <span>
                  {d.formato} · {d.paginas} páginas · {d.tamano}
                </span>
                <a
                  href={d.archivo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.botonSecundario}
                >
                  Abrir en nueva pestaña <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
            {d.nota ? (
              <div className={styles.aviso} style={{ marginTop: 14, marginBottom: 0 }}>
                <Info size={17} aria-hidden="true" />
                <p>{d.nota}</p>
              </div>
            ) : null}
          </section>

          {esReporte && (
            <section className={styles.fichaPanel}>
              <h2 className={styles.fichaPanelTitulo}>Providencias incluidas en el reporte</h2>
              <ul className={styles.listaRelacionadas}>
                {PROVIDENCIAS.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/dashboard/jurisprudencia/providencias/${p.id}`}
                      className={styles.itemRelacionada}
                    >
                      <span>
                        {p.tipo_titulo} {p.numero}
                        <span className={styles.metaPeq}>
                          {p.fecha}
                          {p.ponente ? ` · ${p.ponente}` : ""}
                          {p.expediente ? ` · ${p.expediente}` : ""}
                        </span>
                      </span>
                      <ChevronRight size={15} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {esCatalogo && (
            <section className={styles.fichaPanel}>
              <h2 className={styles.fichaPanelTitulo}>Fuentes incluidas en el catálogo</h2>
              <p className={styles.textoLibre} style={{ marginBottom: 12 }}>
                Selecciona una fuente para abrir su ficha con la descripción y el enlace a su portal
                oficial.
              </p>
              <ol className={styles.listaFuentesCatalogo}>
                {[...FUENTES]
                  .sort((a, b) => a.n - b.n)
                  .map((f) => (
                    <li key={f.id}>
                      <Link
                        href={`/dashboard/jurisprudencia/fuentes/${f.id}`}
                        className={styles.enlaceFuenteCatalogo}
                      >
                        <span>#{String(f.n).padStart(2, "0")}</span>
                        {f.nombre}
                      </Link>
                    </li>
                  ))}
              </ol>
            </section>
          )}

          {esInventario && (
            <section className={styles.fichaPanel}>
              <h2 className={styles.fichaPanelTitulo}>Consulta los 6.000 registros</h2>
              <p className={styles.textoLibre} style={{ marginBottom: 12 }}>
                El inventario contiene los registros 1 a 6.000 de 89.366 del conjunto de datos de
                SUIN-Juriscol (parte 1 de 15). Puedes buscar por norma, número, año, entidad o materia y
                filtrar por tipo, vigencia y sector.
              </p>
              <Link
                href="/dashboard/jurisprudencia?tab=inventario"
                className={styles.botonPrimario}
              >
                <Database size={14} aria-hidden="true" /> Buscar en el inventario
              </Link>
            </section>
          )}
        </div>

        <aside className={styles.fichaColumna}>
          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Datos del documento</h2>
            <dl className={styles.fichaDatosLista}>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Formato</dt>
                <dd className={styles.fichaDatoValor}>{d.formato}</dd>
              </div>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Páginas</dt>
                <dd className={styles.fichaDatoValor}>{d.paginas}</dd>
              </div>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Tamaño</dt>
                <dd className={styles.fichaDatoValor}>{d.tamano}</dd>
              </div>
              {d.fecha && (
                <div className={styles.fichaDato}>
                  <dt className={styles.fichaDatoLabel}>Fecha</dt>
                  <dd className={styles.fichaDatoValor}>{d.fecha}</dd>
                </div>
              )}
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Fuente</dt>
                <dd className={styles.fichaDatoValor}>{d.fuente}</dd>
              </div>
            </dl>
          </section>

          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Enlaces del documento</h2>
            <div className={styles.accionesFicha} style={{ marginTop: 0 }}>
              <a href={d.archivo} target="_blank" rel="noopener noreferrer" className={styles.botonSecundario}>
                <FileText size={14} aria-hidden="true" /> Abrir PDF
              </a>
              <a href={d.archivo} download className={styles.botonSecundario}>
                <Download size={14} aria-hidden="true" /> Descargar
              </a>
              <Link href="/dashboard/jurisprudencia" className={styles.botonSecundario}>
                Ir a Jurisprudencia
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </MarcoFicha>
  );
}
