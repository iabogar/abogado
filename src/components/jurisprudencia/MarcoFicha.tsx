import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import styles from "./jurisprudencia.module.css";

interface Props {
  volverHref: string;
  volverTexto: string;
  etiqueta: string;
  titulo: string;
  subtitulo?: string;
  acciones?: ReactNode;
  children: ReactNode;
}

export default function MarcoFicha({
  volverHref,
  volverTexto,
  etiqueta,
  titulo,
  subtitulo,
  acciones,
  children,
}: Props) {
  return (
    <main className={styles.pagina}>
      <div className={styles.contenedor}>
        <Link href={volverHref} className={styles.migas}>
          <ArrowLeft size={15} aria-hidden="true" /> {volverTexto}
        </Link>

        <header className={styles.fichaEncabezado}>
          <div className={styles.fichaEtiqueta}>
            <span className={styles.insigniaSuave}>{etiqueta}</span>
          </div>
          <h1 className={styles.fichaTitulo}>{titulo}</h1>
          {subtitulo ? <p className={styles.fichaSubtitulo}>{subtitulo}</p> : null}
          {acciones ? <div className={styles.accionesFicha}>{acciones}</div> : null}
        </header>

        {children}

        <footer className={styles.pie}>
          <p>
            Ficha de consulta de la sección Jurisprudencia de IAbogados. Contrasta siempre la información con
            la fuente oficial enlazada antes de usarla en un escrito o decisión.
          </p>
        </footer>
      </div>
    </main>
  );
}
