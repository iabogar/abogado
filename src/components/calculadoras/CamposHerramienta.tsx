"use client";

import type { Campo } from "@/lib/calculos/herramientas/tipos";
import type { Valores } from "@/lib/calculos/herramientas/util";
import calc from "./Calculadora.module.css";
import herramientas from "./Herramientas.module.css";

interface Props {
  campos: Campo[];
  valores: Valores;
  onChange: (key: string, valor: string | boolean | string[]) => void;
  idPrefijo: string;
}

export function valoresIniciales(campos: Campo[]): Valores {
  const iniciales: Valores = {};
  for (const campo of campos) {
    if (campo.tipo === "checkbox") {
      iniciales[campo.key] = campo.defecto ?? false;
    } else if (campo.tipo === "multiple" || campo.tipo === "lista") {
      iniciales[campo.key] = campo.defecto ? [...campo.defecto] : [];
    } else if (campo.tipo === "select") {
      iniciales[campo.key] = campo.defecto ?? campo.opciones[0]?.valor ?? "";
    } else {
      iniciales[campo.key] = campo.defecto ?? "";
    }
  }
  return iniciales;
}

export function valorTexto(valores: Valores, key: string): string {
  const valor = valores[key];
  return typeof valor === "string" ? valor : "";
}

export function valorBooleano(valores: Valores, key: string): boolean {
  return valores[key] === true;
}

export function valorLista(valores: Valores, key: string): string[] {
  const valor = valores[key];
  return Array.isArray(valor) ? valor : [];
}

export default function CamposHerramienta({ campos, valores, onChange, idPrefijo }: Props) {
  return (
    <div className={herramientas.camposRejilla}>
      {campos.map((campo) => {
        const id = `${idPrefijo}-${campo.key}`;
        const ayudaId = campo.ayuda ? `${id}-ayuda` : undefined;

        if (campo.tipo === "checkbox") {
          return (
            <div key={campo.key} className={herramientas.campoAncho}>
              <label className={calc.checkboxFila} htmlFor={id}>
                <input
                  id={id}
                  type="checkbox"
                  checked={valorBooleano(valores, campo.key)}
                  onChange={(e) => onChange(campo.key, e.target.checked)}
                  aria-describedby={ayudaId}
                />
                <span>{campo.label}</span>
              </label>
              {campo.ayuda && (
                <p id={ayudaId} className={calc.textoAyuda} style={{ marginTop: 6 }}>
                  {campo.ayuda}
                </p>
              )}
            </div>
          );
        }

        if (campo.tipo === "multiple") {
          const seleccionados = valorLista(valores, campo.key);
          const labelId = `${id}-label`;
          return (
            <div
              key={campo.key}
              className={`${calc.bloque} ${herramientas.campoAncho}`}
              role="group"
              aria-labelledby={labelId}
            >
              <p id={labelId} className={calc.subtituloBloque}>
                {campo.label}
              </p>
              {campo.opciones.map((opcion) => {
                const opcionId = `${id}-${opcion.valor}`;
                const marcado = seleccionados.includes(opcion.valor);
                return (
                  <label key={opcion.valor} className={calc.checkboxFila} htmlFor={opcionId}>
                    <input
                      id={opcionId}
                      type="checkbox"
                      checked={marcado}
                      onChange={(e) => {
                        const siguiente = e.target.checked
                          ? [...seleccionados, opcion.valor]
                          : seleccionados.filter((v) => v !== opcion.valor);
                        onChange(campo.key, siguiente);
                      }}
                    />
                    <span>{opcion.texto}</span>
                  </label>
                );
              })}
              {campo.ayuda && <p className={calc.textoAyuda}>{campo.ayuda}</p>}
            </div>
          );
        }

        if (campo.tipo === "lista") {
          const items = valorLista(valores, campo.key);
          const labelId = `${id}-label`;
          const actualizarItem = (indice: number, texto: string) => {
            const siguiente = items.map((item, i) => (i === indice ? texto : item));
            onChange(campo.key, siguiente);
          };
          return (
            <div
              key={campo.key}
              className={`${calc.bloque} ${herramientas.campoAncho}`}
              role="group"
              aria-labelledby={labelId}
            >
              <p id={labelId} className={calc.subtituloBloque}>
                {campo.label}
              </p>
              {items.length === 0 ? (
                <p className={calc.textoAyuda}>
                  Aún no hay elementos. Agrega el primero para incluirlo en el documento.
                </p>
              ) : (
                <div className={herramientas.listaItems}>
                  {items.map((item, indice) => (
                    <div key={indice} className={herramientas.listaItem}>
                      <input
                        type="text"
                        className={calc.campo}
                        value={item}
                        onChange={(e) => actualizarItem(indice, e.target.value)}
                        placeholder={campo.placeholderItem || `${campo.label} ${indice + 1}`}
                        aria-label={`${campo.label} ${indice + 1}`}
                      />
                      <button
                        type="button"
                        className={`${calc.botonQuitar} ${herramientas.quitarLista}`}
                        onClick={() => onChange(campo.key, items.filter((_, i) => i !== indice))}
                        aria-label={`Quitar ${campo.label} ${indice + 1}`}
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <button
                type="button"
                className={calc.botonAgregar}
                onClick={() => onChange(campo.key, [...items, ""])}
              >
                + Agregar {campo.label.toLowerCase()}
              </button>
              {campo.ayuda && <p className={calc.textoAyuda}>{campo.ayuda}</p>}
            </div>
          );
        }

        const valor = valorTexto(valores, campo.key);
        const ayuda = campo.ayuda ? (
          <p id={ayudaId} className={calc.textoAyuda} style={{ marginTop: 6 }}>
            {campo.ayuda}
          </p>
        ) : null;

        if (campo.tipo === "textoLargo") {
          return (
            <div key={campo.key} className={herramientas.campoAncho}>
              <label className={calc.etiqueta} htmlFor={id}>
                {campo.label}
              </label>
              <textarea
                id={id}
                className={calc.campo}
                rows={5}
                value={valor}
                placeholder={campo.placeholder}
                onChange={(e) => onChange(campo.key, e.target.value)}
                aria-describedby={ayudaId}
                style={{ resize: "vertical", minHeight: 118, lineHeight: 1.55 }}
              />
              {ayuda}
            </div>
          );
        }

        if (campo.tipo === "select") {
          return (
            <div key={campo.key}>
              <label className={calc.etiqueta} htmlFor={id}>
                {campo.label}
              </label>
              <select
                id={id}
                className={calc.campo}
                value={valor}
                onChange={(e) => onChange(campo.key, e.target.value)}
                aria-describedby={ayudaId}
              >
                {campo.opciones.map((opcion) => (
                  <option key={opcion.valor} value={opcion.valor}>
                    {opcion.texto}
                  </option>
                ))}
              </select>
              {ayuda}
            </div>
          );
        }

        const esFecha = campo.tipo === "fecha";
        const esNumerico = campo.tipo === "numero" || campo.tipo === "porcentaje";
        return (
          <div key={campo.key}>
            <label className={calc.etiqueta} htmlFor={id}>
              {campo.label}
            </label>
            <input
              id={id}
              type={esFecha ? "date" : "text"}
              inputMode={esNumerico ? "decimal" : undefined}
              className={calc.campo}
              value={valor}
              placeholder={campo.placeholder}
              onChange={(e) => onChange(campo.key, e.target.value)}
              aria-describedby={ayudaId}
              autoComplete="off"
            />
            {ayuda}
          </div>
        );
      })}
    </div>
  );
}
