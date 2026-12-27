import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Landmark,
  Scale,
  ShieldCheck,
  BookOpen,
  type LucideIcon,
} from "lucide-react";
import calc from "@/components/calculadoras/Calculadora.module.css";

interface Entidad {
  nombre: string;
  descripcion: string;
  url: string;
}

interface Categoria {
  titulo: string;
  Icono: LucideIcon;
  entidades: Entidad[];
}

const CATEGORIAS: Categoria[] = [
  {
    titulo: "Altas cortes y gobierno judicial",
    Icono: Scale,
    entidades: [
      {
        nombre: "Rama Judicial",
        descripcion: "Portal oficial del poder judicial colombiano: sedes, servicios, acuerdos y normatividad.",
        url: "https://www.ramajudicial.gov.co",
      },
      {
        nombre: "Corte Suprema de Justicia",
        descripcion: "Relatoría, providencias y comunicados de las salas civil, laboral, penal y plena.",
        url: "https://www.cortesuprema.gov.co",
      },
      {
        nombre: "Consejo de Estado",
        descripcion: "Jurisdicción de lo contencioso administrativo: sentencias, conceptos y normatividad.",
        url: "https://www.consejodeestado.gov.co",
      },
      {
        nombre: "Corte Constitucional",
        descripcion: "Sentencias de control de constitucionalidad, tutelas y relatoría.",
        url: "https://www.corteconstitucional.gov.co",
      },
      {
        nombre: "Consejo Superior de la Judicatura",
        descripcion: "Administración de la Rama Judicial, disciplina y acuerdos administrativos.",
        url: "https://www.ramajudicial.gov.co/web/consejo-superior-de-la-judicatura",
      },
    ],
  },
  {
    titulo: "Justicia y ministerio público",
    Icono: ShieldCheck,
    entidades: [
      {
        nombre: "Fiscalía General de la Nación",
        descripcion: "Noticias, transparencia, atención al usuario y servicios de la entidad.",
        url: "https://www.fiscalia.gov.co",
      },
      {
        nombre: "Procuraduría General de la Nación",
        descripcion: "Vigilancia del cumplimiento de la Constitución y las leyes, y actuación disciplinaria.",
        url: "https://www.procuraduria.gov.co",
      },
      {
        nombre: "Defensoría del Pueblo",
        descripcion: "Protección y promoción de los derechos humanos y defensa pública.",
        url: "https://www.defensoria.gov.co",
      },
      {
        nombre: "Ministerio de Justicia y del Derecho",
        descripcion: "Política pública de justicia, normatividad y servicios al ciudadano.",
        url: "https://www.minjusticia.gov.co",
      },
      {
        nombre: "INPEC",
        descripcion: "Instituto Nacional Penitenciario y Carcelario: establecimientos y servicios.",
        url: "https://www.inpec.gov.co",
      },
    ],
  },
  {
    titulo: "Notariado, registro y consulta de procesos",
    Icono: BookOpen,
    entidades: [
      {
        nombre: "Superintendencia de Notariado y Registro",
        descripcion: "Notarías, oficinas de registro de instrumentos públicos y trámites registrales.",
        url: "https://www.supernotariado.gov.co",
      },
      {
        nombre: "Registraduría Nacional del Estado Civil",
        descripcion: "Identificación, registro civil, certificados y trámites ciudadanos.",
        url: "https://www.registraduria.gov.co",
      },
      {
        nombre: "Consulta de procesos de la Rama Judicial",
        descripcion: "Consulta de actuaciones y estados de procesos judiciales en todo el país.",
        url: "https://consultaprocesos.ramajudicial.gov.co/",
      },
    ],
  },
  {
    titulo: "Consulta financiera, tributaria y estadística",
    Icono: Landmark,
    entidades: [
      {
        nombre: "Superintendencia Financiera de Colombia",
        descripcion: "Certificaciones de tasas de interés, usura, entidades vigiladas y normatividad.",
        url: "https://www.superfinanciera.gov.co",
      },
      {
        nombre: "Dirección de Impuestos y Aduanas Nacionales (DIAN)",
        descripcion: "Tributos, UVT, resoluciones, trámites y servicios tributarios.",
        url: "https://www.dian.gov.co",
      },
      {
        nombre: "Banco de la República",
        descripcion: "Estadísticas, series del IPC, tasas de interés y normatividad cambiaria.",
        url: "https://www.banrep.gov.co",
      },
      {
        nombre: "DANE",
        descripcion: "Estadísticas oficiales, IPC, población y encuestas.",
        url: "https://www.dane.gov.co",
      },
    ],
  },
];

export default function DirectorioJudicialPage() {
  return (
    <div className={calc.pagina}>
      <div className={`${calc.contenedor} ${calc.contenedorAmplio}`}>
        <header className={calc.encabezado}>
          <div className={calc.cabeceraTexto}>
            <span className={calc.iconoArea}>
              <Landmark size={19} aria-hidden="true" />
            </span>
            <div>
              <p className={calc.kicker}>IAbogados · Consulta</p>
              <h1 className={calc.titulo}>Directorio judicial</h1>
              <p className={calc.subtitulo}>
                Accesos directos a las corporaciones judiciales, entidades de justicia y fuentes
                oficiales de consulta en Colombia.
              </p>
            </div>
          </div>
          <Link href="/dashboard/calculadoras" className={calc.volver}>
            <ArrowLeft size={15} aria-hidden="true" />
            Calculadoras
          </Link>
        </header>

        <div className="grid gap-5 md:grid-cols-2">
          {CATEGORIAS.map((categoria) => {
            const Icono = categoria.Icono;
            return (
              <section
                key={categoria.titulo}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.35)]"
              >
                <h2 className="mb-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e9c15c]">
                  <Icono size={15} aria-hidden="true" />
                  {categoria.titulo}
                </h2>
                <ul className="flex flex-col gap-3">
                  {categoria.entidades.map((entidad) => (
                    <li key={entidad.nombre}>
                      <a
                        href={entidad.url}
                        target="_blank"
                        rel="noreferrer"
                        className="group block rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 transition-colors hover:border-[#cc9817]/55 hover:bg-[#cc9817]/[0.06]"
                      >
                        <span className="flex items-start justify-between gap-3">
                          <span className="text-sm font-semibold text-white/90 group-hover:text-white">
                            {entidad.nombre}
                          </span>
                          <ExternalLink
                            size={14}
                            className="mt-0.5 shrink-0 text-white/30 group-hover:text-[#e9c15c]"
                            aria-hidden="true"
                          />
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-white/50">
                          {entidad.descripcion}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <p className={calc.aviso}>
          Directorio informativo de acceso a sitios oficiales. Los enlaces pueden cambiar; verifica
          siempre la sede, el canal oficial y la competencia de la entidad antes de radicar una
          actuación. Este directorio no sustituye los sistemas oficiales de consulta de procesos.
        </p>
      </div>
    </div>
  );
}
