import type { ResultadoCalculo } from "@/lib/calculos/herramientas/tipos";
import {
  FilaResultado,
  NotasResultado,
  ValorDestacado,
} from "./MarcoCalculadora";
import calc from "./Calculadora.module.css";
import herramientas from "./Herramientas.module.css";

export default function ResultadoCalculoVista({
  resultado,
}: {
  resultado: ResultadoCalculo;
}) {
  return (
    <>
      {resultado.destacado && (
        <ValorDestacado
          etiqueta={resultado.destacado.etiqueta}
          valor={resultado.destacado.valor}
        />
      )}
      {resultado.filas && resultado.filas.length > 0 && (
        <div className={calc.filasResultado}>
          {resultado.filas.map((fila, i) => (
            <FilaResultado
              key={`${fila.etiqueta}-${i}`}
              etiqueta={fila.etiqueta}
              valor={fila.valor}
              total={fila.total}
            />
          ))}
        </div>
      )}
      {resultado.bloques?.map((bloque, i) => (
        <div key={`${bloque.titulo ?? "bloque"}-${i}`} className={herramientas.bloqueResultado}>
          {bloque.titulo && (
            <p className={herramientas.bloqueResultadoTitulo}>{bloque.titulo}</p>
          )}
          <div className={calc.filasResultado}>
            {bloque.filas.map((fila, j) => (
              <FilaResultado
                key={`${fila.etiqueta}-${j}`}
                etiqueta={fila.etiqueta}
                valor={fila.valor}
                total={fila.total}
              />
            ))}
          </div>
        </div>
      ))}
      {resultado.notas && resultado.notas.length > 0 && (
        <NotasResultado notas={resultado.notas} />
      )}
    </>
  );
}
