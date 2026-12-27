import type { Valores } from "./util";

export interface OpcionSelect {
  valor: string;
  texto: string;
}

export interface CampoBase {
  key: string;
  label: string;
  ayuda?: string;
  placeholder?: string;
}

export interface CampoTexto extends CampoBase {
  tipo: "texto" | "numero" | "porcentaje" | "fecha" | "textoLargo";
  defecto?: string;
}

export interface CampoSelect extends CampoBase {
  tipo: "select";
  opciones: OpcionSelect[];
  defecto?: string;
}

export interface CampoCheckbox extends CampoBase {
  tipo: "checkbox";
  defecto?: boolean;
}

export interface CampoMultiple extends CampoBase {
  tipo: "multiple";
  opciones: OpcionSelect[];
  defecto?: string[];
}

export interface CampoLista extends CampoBase {
  tipo: "lista";
  defecto?: string[];
  placeholderItem?: string;
}

export type Campo =
  | CampoTexto
  | CampoSelect
  | CampoCheckbox
  | CampoMultiple
  | CampoLista;

export interface FilaResultado {
  etiqueta: string;
  valor: string;
  total?: boolean;
}

export interface BloqueResultado {
  titulo?: string;
  filas: FilaResultado[];
}

export interface ResultadoCalculo {
  error?: string;
  destacado?: { etiqueta: string; valor: string };
  filas?: FilaResultado[];
  bloques?: BloqueResultado[];
  notas?: string[];
}

export type FuncionCalculo = (valores: Valores) => ResultadoCalculo;
export type FuncionGenerador = (valores: Valores) => string;

export interface ImplementacionCalculo {
  tipo: "calculo";
  campos: Campo[];
  calcular: FuncionCalculo;
  boton?: string;
}

export interface ImplementacionGenerador {
  tipo: "generador";
  campos: Campo[];
  generar: FuncionGenerador;
  boton?: string;
  nombreArchivo?: string;
  notas?: string[];
}

export interface ImplementacionEspecial {
  tipo: "terminos" | "calendario";
}

export type ImplementacionHerramienta =
  | ImplementacionCalculo
  | ImplementacionGenerador
  | ImplementacionEspecial;
