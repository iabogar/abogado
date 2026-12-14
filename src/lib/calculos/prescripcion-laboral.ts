// Prescripción de derechos laborales — art. 488 CST y art. 151 CPT: 3 años desde que la obligación es exigible.
// Art. 489 CST: el simple reclamo escrito del trabajador, recibido por el empleador, interrumpe la
// prescripción por una sola vez, y el término vuelve a correr por un lapso igual (3 años).
// La demanda también interrumpe (art. 94 CGP), siempre que el auto admisorio se notifique dentro del año
// siguiente; esa notificación no se calcula aquí y se marca como alerta.
// La fecha de exigibilidad de cada derecho la ingresa el usuario: depende del tipo de prestación.

export const TERMINO_PRESCRIPCION_LABORAL_ANIOS = 3;

export interface DerechoLaboral {
  nombre: string;
  /** Fecha desde la cual la obligación es exigible (YYYY-MM-DD). */
  fechaExigible: string;
}

export interface EntradaPrescripcionLaboral {
  derechos: DerechoLaboral[];
  /** Fecha del reclamo escrito recibido por el empleador (YYYY-MM-DD). Opcional. */
  fechaReclamo?: string | null;
  /** Fecha de presentación de la demanda (YYYY-MM-DD). Opcional. */
  fechaDemanda?: string | null;
  /** Fecha de corte del cálculo (YYYY-MM-DD). */
  fechaCorte: string;
}

export interface ResultadoDerecho {
  nombre: string;
  fechaExigible: string;
  limiteSinInterrupcion: string;
  limiteVigente: string;
  interrumpidoPor: "reclamo" | "demanda" | null;
  prescrito: boolean;
  diasRestantes: number;
}

export interface ResultadoPrescripcionLaboral {
  derechos: ResultadoDerecho[];
  errores: string[];
  notas: string[];
}

function aFecha(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function aIso(f: Date): string {
  return f.toISOString().slice(0, 10);
}

function sumarAnios(iso: string, anios: number): string {
  const f = aFecha(iso);
  f.setUTCFullYear(f.getUTCFullYear() + anios);
  return aIso(f);
}

export function calcularPrescripcionLaboral(e: EntradaPrescripcionLaboral): ResultadoPrescripcionLaboral {
  const errores: string[] = [];
  const notas: string[] = [];

  if (!e.fechaCorte) errores.push("Falta la fecha de corte.");
  if (e.derechos.length === 0) errores.push("Agrega al menos un derecho con su fecha de exigibilidad.");
  e.derechos.forEach((d, i) => {
    if (!d.nombre.trim()) errores.push(`El derecho ${i + 1} no tiene nombre.`);
    if (!d.fechaExigible) errores.push(`El derecho ${i + 1} no tiene fecha de exigibilidad.`);
  });
  if (errores.length > 0) return { derechos: [], errores, notas };

  const corte = aFecha(e.fechaCorte);
  const resultados: ResultadoDerecho[] = e.derechos.map((d) => {
    const limiteSinInterrupcion = sumarAnios(d.fechaExigible, TERMINO_PRESCRIPCION_LABORAL_ANIOS);
    let limiteVigente = limiteSinInterrupcion;
    let interrumpidoPor: "reclamo" | "demanda" | null = null;

    // El reclamo interrumpe solo si llega después de la exigibilidad y antes de que prescriba.
    if (e.fechaReclamo && e.fechaReclamo >= d.fechaExigible && e.fechaReclamo < limiteSinInterrupcion) {
      limiteVigente = sumarAnios(e.fechaReclamo, TERMINO_PRESCRIPCION_LABORAL_ANIOS);
      interrumpidoPor = "reclamo";
    }

    // La demanda, si se presentó antes del límite vigente, interrumpe; el juez verifica la notificación.
    const demandaInterrumpe =
      !!e.fechaDemanda && e.fechaDemanda >= d.fechaExigible && e.fechaDemanda < limiteVigente;
    if (demandaInterrumpe) {
      interrumpidoPor = "demanda";
    }

    const prescrito = !demandaInterrumpe && corte >= aFecha(limiteVigente);
    const diasRestantes = Math.max(0, Math.round((aFecha(limiteVigente).getTime() - corte.getTime()) / 86400000));

    return {
      nombre: d.nombre,
      fechaExigible: d.fechaExigible,
      limiteSinInterrupcion,
      limiteVigente: demandaInterrumpe ? (e.fechaDemanda as string) : limiteVigente,
      interrumpidoPor,
      prescrito,
      diasRestantes,
    };
  });

  if (e.fechaReclamo) {
    notas.push("El reclamo interrumpe por una sola vez: aplica a los derechos exigibles antes del reclamo y que aún no hubieran prescrito.");
  }
  if (e.fechaDemanda) {
    notas.push("Si hubo demanda, verifica que el auto admisorio se haya notificado dentro del año siguiente (art. 94 CGP).");
  }
  notas.push("La exigibilidad de cada prestación la define el tipo de derecho; revisa la fecha que ingresas.");

  return { derechos: resultados, errores, notas };
}
