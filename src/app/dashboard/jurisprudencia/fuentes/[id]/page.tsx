import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ExternalLink, FileText, Info } from "lucide-react";
import MarcoFicha from "@/components/jurisprudencia/MarcoFicha";
import { FUENTES, obtenerFuente } from "@/lib/jurisprudencia/datos";
import styles from "@/components/jurisprudencia/jurisprudencia.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return FUENTES.map((f) => ({ id: f.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const f = obtenerFuente(id);
  if (!f) return { title: "Fuente no encontrada | IAbogados" };
  return {
    title: `${f.nombre} | Fuentes jurídicas | IAbogados`,
    description: f.descripcion,
  };
}

export default async function FuentePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const f = obtenerFuente(id);
  if (!f) notFound();

  const relacionadas = FUENTES.filter((otra) => otra.categoria === f.categoria && otra.id !== f.id).slice(0, 8);
  const categorias = Array.from(new Set(FUENTES.map((fuente) => fuente.categoria)));

  return (
    <MarcoFicha
      volverHref="/dashboard/jurisprudencia?tab=fuentes"
      volverTexto="Volver a fuentes jurídicas"
      etiqueta={f.categoria}
      titulo={f.nombre}
      subtitulo={f.descripcion}
      acciones={
        f.url ? (
          <a
            href={f.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.botonPrimario}
          >
            Abrir portal oficial <ExternalLink size={14} aria-hidden="true" />
          </a>
        ) : null
      }
    >
      <div className={styles.fichaRejilla}>
        <div className={styles.fichaColumna}>
          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Descripción de la fuente</h2>
            <p className={styles.textoLibre}>{f.descripcion}</p>
          </section>

          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Acceso a los documentos</h2>
            <div className={styles.aviso}>
              <Info size={17} aria-hidden="true" />
              <p>
                Esta ficha identifica la fuente y enlaza su portal oficial. Las providencias, conceptos,
                laudos o actos que publica esta entidad se consultan directamente en su sitio web; el
                catálogo no reproduce esos documentos.
              </p>
            </div>
            {f.url ? (
              <a
                href={f.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.botonPrimario}
              >
                Ir al portal oficial de la fuente <ExternalLink size={14} aria-hidden="true" />
              </a>
            ) : (
              <p className={styles.textoLibre}>El catálogo no registra un enlace para esta fuente.</p>
            )}
          </section>

          {relacionadas.length > 0 && (
            <section className={styles.fichaPanel}>
              <h2 className={styles.fichaPanelTitulo}>Más fuentes de {f.categoria}</h2>
              <ul className={styles.listaRelacionadas}>
                {relacionadas.map((otra) => (
                  <li key={otra.id}>
                    <Link
                      href={`/dashboard/jurisprudencia/fuentes/${otra.id}`}
                      className={styles.itemRelacionada}
                    >
                      <span>{otra.nombre}</span>
                      <ChevronRight size={15} aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className={styles.accionesFicha}>
                <Link
                  href="/dashboard/jurisprudencia?tab=fuentes"
                  className={styles.botonSecundario}
                >
                  Ver las {FUENTES.length} fuentes
                </Link>
              </div>
            </section>
          )}
        </div>

        <aside className={styles.fichaColumna}>
          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Datos de la ficha</h2>
            <dl className={styles.fichaDatosLista}>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Número de catálogo</dt>
                <dd className={styles.fichaDatoValor}>#{String(f.n).padStart(2, "0")}</dd>
              </div>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Categoría</dt>
                <dd className={styles.fichaDatoValor}>{f.categoria}</dd>
              </div>
              <div className={styles.fichaDato}>
                <dt className={styles.fichaDatoLabel}>Portal oficial</dt>
                <dd className={styles.fichaDatoValor}>
                  {f.url ? (
                    <a
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.botonSecundario}
                    >
                      Visitar sitio <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Documento de origen</h2>
            <p className={styles.textoLibre} style={{ marginBottom: 12 }}>
              Esta ficha hace parte del catálogo de {FUENTES.length} fuentes jurídicas públicas incluidas en
              la sección Jurisprudencia.
            </p>
            <Link
              href="/dashboard/jurisprudencia/documentos/catalogo-fuentes-juridicas-colombia"
              className={styles.botonSecundario}
            >
              <FileText size={14} aria-hidden="true" /> Ver catálogo en PDF
            </Link>
          </section>

          <section className={styles.fichaPanel}>
            <h2 className={styles.fichaPanelTitulo}>Categorías del catálogo</h2>
            <div className={styles.etiquetasCategoria}>
              {categorias.map((categoria) => (
                <span key={categoria} className={styles.insigniaSuave}>
                  {categoria}
                </span>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </MarcoFicha>
  );
}
