"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  SUSPENSIONES_NACIONALES,
  festivosDeAnio,
  semanaSanta,
} from "@/lib/calculos/herramientas/calendario";
import {
  diaSemana,
  fechaBonita,
  fechaCortaBonita,
} from "@/lib/calculos/herramientas/util";
import type { HerramientaRegistrada } from "@/lib/calculos/herramientas/registro";
import { ETIQUETAS_AREA } from "@/lib/calculos/herramientas/registro";
import MarcoCalculadora, { ValorDestacado } from "./MarcoCalculadora";
import calc from "./Calculadora.module.css";
import herramientas from "./Herramientas.module.css";

const ANIOS = [2024, 2025, 2026, 2027, 2028, 2029, 2030];

interface Props {
  meta: HerramientaRegistrada;
  Icono: LucideIcon;
}

function iso(anio: number, mes: number, dia: number): string {
  return `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

export default function CalendarioJudicial({ meta, Icono }: Props) {
  const [anio, setAnio] = useState(2026);
  const festivos = useMemo(() => festivosDeAnio(anio), [anio]);
  const semana = useMemo(() => semanaSanta(anio), [anio]);
  const rama = iso(anio, 12, 17);
  const vacanciaActualInicio = fechaBonita(iso(anio, 12, 20));
  const vacanciaActualFin = fechaBonita(iso(anio + 1, 1, 10));
  const vacanciaPreviaInicio = fechaBonita(iso(anio - 1, 12, 20));
  const vacanciaPreviaFin = fechaBonita(iso(anio, 1, 10));

  return (
    <MarcoCalculadora
      titulo={meta.titulo}
      area={ETIQUETAS_AREA[meta.area]}
      Icono={Icono}
      subtitulo={meta.descripcion}
      amplio
      pantalla={
        <>
          <ValorDestacado
            etiqueta={`Calendario judicial ${anio}`}
            valor={`${festivos.length} festivos nacionales`}
          />
          <p className={calc.descripcionResultado}>
            Incluye vacancia judicial, Semana Santa, Día de la Rama Judicial y suspensiones
            nacionales de términos.
          </p>
        </>
      }
    >
      <div>
        <label className={calc.etiqueta} htmlFor={`${meta.id}-anio`}>
          Año del calendario
        </label>
        <select
          id={`${meta.id}-anio`}
          className={calc.campo}
          value={anio}
          onChange={(e) => setAnio(Number(e.target.value) || 2026)}
        >
          {ANIOS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      <div className={herramientas.panelCalendario}>
        <p className={herramientas.panelTitulo}>Vacancia judicial</p>
        <p className={herramientas.panelTexto}>
          <strong>Periodo que inicia en {anio}:</strong> {vacanciaActualInicio} al{" "}
          {vacanciaActualFin}. Comprende del 20 de diciembre al 10 de enero, ambos inclusive
          (Decreto 1660 de 1978, art. 107).
        </p>
        <p className={herramientas.panelTexto}>
          <strong>Periodo que viene del año anterior:</strong> {vacanciaPreviaInicio} al{" "}
          {vacanciaPreviaFin}.
        </p>
      </div>

      <div className={herramientas.panelCalendario}>
        <p className={herramientas.panelTitulo}>Semana Santa {anio}</p>
        <p className={herramientas.panelTexto}>
          <strong>Lunes a miércoles santos (no se presta atención al público):</strong>{" "}
          {fechaCortaBonita(semana.noAtiende[0])} ({diaSemana(semana.noAtiende[0])}) al{" "}
          {fechaCortaBonita(semana.noAtiende[1])} ({diaSemana(semana.noAtiende[1])}).
        </p>
        <p className={herramientas.panelTexto}>
          <strong>Jueves y viernes santos (festivos):</strong>{" "}
          {fechaCortaBonita(semana.festivos[0])} y {fechaCortaBonita(semana.festivos[1])}.
        </p>
        <p className={herramientas.panelTexto}>
          Los días de Semana Santa son inhábiles para las actuaciones judiciales (Ley 270 de
          1996, art. 146).
        </p>
      </div>

      <div className={herramientas.panelCalendario}>
        <p className={herramientas.panelTitulo}>Día de la Rama Judicial</p>
        <p className={herramientas.panelTexto}>
          {fechaBonita(rama)} ({diaSemana(rama)}). Es día inhábil y no corren términos
          (Decreto 2766 de 1980).
        </p>
      </div>

      <div className={herramientas.panelCalendario}>
        <p className={herramientas.panelTitulo}>Suspensiones nacionales de términos</p>
        {SUSPENSIONES_NACIONALES.map((s) => (
          <p key={`${s.desde}-${s.hasta}`} className={herramientas.panelTexto}>
            <strong>
              {fechaCortaBonita(s.desde)} a {fechaCortaBonita(s.hasta)}:
            </strong>{" "}
            {s.motivo}.
          </p>
        ))}
        <p className={herramientas.panelTexto}>
          Pueden existir suspensiones o cierres locales adicionales; verifica los acuerdos de la
          Rama Judicial y de la autoridad judicial respectiva.
        </p>
      </div>

      <div className={herramientas.panelCalendario}>
        <p className={herramientas.panelTitulo}>Festivos nacionales de {anio}</p>
        <ul className={herramientas.listaFestivos}>
          {festivos.map((festivo) => (
            <li key={`${festivo.fecha}-${festivo.nombre}`}>
              <strong>{festivo.nombre}</strong>
              <span>
                {fechaCortaBonita(festivo.fecha)} · {diaSemana(festivo.fecha)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Link
        href="/dashboard/calculadoras/calculadora-terminos"
        className={herramientas.enlaceBoton}
      >
        Calcular términos hábiles
      </Link>

      <div className={herramientas.notasHerramienta}>
        <p>
          Los festivos nacionales se calculan conforme a la Ley 51 de 1983 (traslado al lunes
          siguiente de los festivos Emiliani) y a los festivos religiosos de la Ley 270 de 1996.
          Verifica siempre el calendario oficial de la Rama Judicial antes de radicar o contar un
          término.
        </p>
        <p>
          Las fechas de vacancia judicial y de Semana Santa son inhábiles para las actuaciones
          judiciales, pero los términos administrativos o contractuales pueden regirse por reglas
          distintas.
        </p>
      </div>
    </MarcoCalculadora>
  );
}
