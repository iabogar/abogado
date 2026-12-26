import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Calculator, type LucideIcon } from "lucide-react";
import estilos from "./Calculadora.module.css";

interface Props {
  titulo: string;
  area: string;
  Icono: LucideIcon;
  children: ReactNode;
  pantalla?: ReactNode;
  subtitulo?: string;
  amplio?: boolean;
}

export default function MarcoCalculadora({
  titulo,
  area,
  Icono,
  children,
  pantalla,
  subtitulo,
  amplio = false,
}: Props) {
  return (
    <div className={estilos.pagina}>
      <div className={`${estilos.contenedor} ${amplio ? estilos.contenedorAmplio : ""}`}>
        <header className={estilos.encabezado}>
          <div className={estilos.cabeceraTexto}>
            <span className={estilos.iconoArea}>
              <Icono size={19} aria-hidden="true" />
            </span>
            <div>
              <p className={estilos.kicker}>IAbogados · {area}</p>
              <h1 className={estilos.titulo}>{titulo}</h1>
              {subtitulo && <p className={estilos.subtitulo}>{subtitulo}</p>}
            </div>
          </div>
          <Link href="/dashboard/calculadoras" className={estilos.volver}>
            <ArrowLeft size={15} aria-hidden="true" />
            Calculadoras
          </Link>
        </header>

        <div className={estilos.dispositivo}>
          <div className={estilos.barraSuperior}>
            <span className={estilos.marcaCalc}>
              <Calculator size={14} aria-hidden="true" />
              Calculadora jurídica
            </span>
            <span className={estilos.estado}>
              <span className={estilos.estadoPunto} aria-hidden="true" />
              {area}
            </span>
          </div>

          <section className={estilos.pantalla} aria-live="polite">
            {pantalla ?? (
              <div className={estilos.pantallaVacia}>
                <p className={estilos.pantallaEtiqueta}>Resultado</p>
                <p className={estilos.pantallaCero}>0</p>
                <p className={estilos.pantallaAyuda}>
                  Ingresa los datos y pulsa Calcular para ver el resultado.
                </p>
              </div>
            )}
          </section>

          <div className={estilos.cuerpo}>{children}</div>
        </div>
      </div>
    </div>
  );
}

export function ValorDestacado({ etiqueta, valor }: { etiqueta: string; valor: ReactNode }) {
  return (
    <div>
      <p className={estilos.etiquetaResultado}>{etiqueta}</p>
      <p className={estilos.valorGrande}>{valor}</p>
    </div>
  );
}

export function FilaResultado({
  etiqueta,
  valor,
  total = false,
}: {
  etiqueta: string;
  valor: ReactNode;
  total?: boolean;
}) {
  return (
    <div className={`${estilos.filaResultado} ${total ? estilos.filaTotal : ""}`}>
      <span className={estilos.filaEtiqueta}>{etiqueta}</span>
      <span className={estilos.filaValor}>{valor}</span>
    </div>
  );
}

export function NotasResultado({ notas }: { notas: string[] }) {
  if (notas.length === 0) return null;
  return (
    <div className={estilos.notasResultado}>
      {notas.map((nota, i) => (
        <p key={i}>{nota}</p>
      ))}
    </div>
  );
}

export function MensajeError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className={estilos.mensajeError}>
      {children}
    </p>
  );
}
