"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ExpedienteResumen = { id: string; numero: string; cliente: string };

const MAX_BYTES_FASE = 200_000;

const plantillas = [
  {
    id: "tutela",
    nombre: "Acción de Tutela",
    icono: "⚖️",
    descripcion: "Protección inmediata de derechos fundamentales",
    contenido: `SEÑOR
JUEZ CONSTITUCIONAL
E. S. D.

Referencia: Acción de Tutela
Accionante: [NOMBRE COMPLETO]
Accionado: [ENTIDAD O PERSONA]

Yo, [NOMBRE COMPLETO], identificado con cédula de ciudadanía No. [NÚMERO] expedida en [LUGAR], en ejercicio del derecho consagrado en el artículo 86 de la Constitución Política de Colombia, presento acción de tutela contra [NOMBRE DEL ACCIONADO], con el fin de que se protejan mis derechos fundamentales vulnerados.

HECHOS

1. [Describir el primer hecho relevante]
2. [Describir el segundo hecho relevante]
3. [Continuar con los hechos cronológicamente]

DERECHOS VULNERADOS

Considero que se han vulnerado mis derechos fundamentales a:
- [Derecho 1, ej: salud, vida, debido proceso]
- [Derecho 2]
- [Derecho 3]

PRETENSIONES

Con base en los hechos y derechos expuestos, solicito respetuosamente al Señor Juez:

PRIMERA: Ordenar a [ACCIONADO] que en el término de cuarenta y ocho (48) horas proceda a [acción concreta solicitada].

SEGUNDA: Proteger el derecho fundamental a [derecho] del accionante.

TERCERA: Ordenar las medidas necesarias para evitar la repetición de la conducta vulneradora.

FUNDAMENTOS DE DERECHO

Invoco como fundamento de esta acción:
- Artículo 86 de la Constitución Política de Colombia
- Decreto 2591 de 1991
- Jurisprudencia de la Corte Constitucional (Sentencia T-760/08)

PRUEBAS

Anexo los siguientes documentos:
1. [Documento 1]
2. [Documento 2]
3. [Documento 3]

NOTIFICACIONES

Recibiré notificaciones en:
Dirección: [DIRECCIÓN COMPLETA]
Teléfono: [TELÉFONO]
Correo electrónico: [EMAIL]

Del Señor Juez,

Atentamente,


_____________________________
[NOMBRE COMPLETO]
C.C. No. [NÚMERO] de [LUGAR]`,
  },
  {
    id: "peticion",
    nombre: "Derecho de Petición",
    icono: "📝",
    descripcion: "Solicitud formal ante autoridades públicas",
    contenido: `SEÑOR
[NOMBRE DE LA ENTIDAD O AUTORIDAD]
[CARGO DEL FUNCIONARIO]
E. S. D.

Referencia: Derecho de Petición - Artículo 23 Constitución Política
Peticionario: [NOMBRE COMPLETO]
Asunto: [DESCRIPCIÓN BREVE DEL OBJETO DE LA PETICIÓN]

Yo, [NOMBRE COMPLETO], identificado con cédula de ciudadanía No. [NÚMERO] expedida en [LUGAR], en ejercicio del derecho de petición consagrado en el artículo 23 de la Constitución Política de Colombia y regulado por la Ley 1755 de 2015, respetuosamente me dirijo a su despacho para solicitar:

PETICIÓN

[Describir de manera clara y concreta lo que se solicita]

HECHOS

1. [Hecho relevante 1]
2. [Hecho relevante 2]
3. [Hecho relevante 3]

FUNDAMENTOS DE DERECHO

Sustento esta petición en:
- Artículo 23 de la Constitución Política de Colombia
- Ley 1755 de 2015 (Derecho de Petición)
- [Otras normas aplicables]

ANEXOS

Adjunto a la presente petición los siguientes documentos:
1. [Documento 1]
2. [Documento 2]

NOTIFICACIONES

Recibiré respuesta y notificaciones en:
Dirección: [DIRECCIÓN COMPLETA]
Teléfono: [TELÉFONO]
Correo electrónico: [EMAIL]

Agradezco de antemano la atención prestada a la presente petición y quedo atento a su pronta respuesta dentro de los términos legales establecidos.

Del Señor [CARGO],

Atentamente,


_____________________________
[NOMBRE COMPLETO]
C.C. No. [NÚMERO] de [LUGAR]
Fecha: [FECHA]`,
  },
  {
    id: "contrato",
    nombre: "Contrato de Servicios",
    icono: "📄",
    descripcion: "Contrato de prestación de servicios",
    contenido: `CONTRATO DE PRESTACIÓN DE SERVICIOS No. [NÚMERO]

Entre los suscritos a saber:

[NOMBRE DEL CONTRATANTE], identificado con cédula de ciudadanía No. [NÚMERO], quien en adelante se denominará EL CONTRATANTE, por una parte, y

[NOMBRE DEL CONTRATISTA], identificado con cédula de ciudadanía No. [NÚMERO], quien en adelante se denominará EL CONTRATISTA, por la otra parte, hemos acordado celebrar el presente contrato de prestación de servicios, el cual se regirá por las siguientes cláusulas:

CLÁUSULA PRIMERA - OBJETO: EL CONTRATISTA se obliga a prestar a EL CONTRATANTE los servicios de [DESCRIPCIÓN DE LOS SERVICIOS], de acuerdo con las especificaciones técnicas establecidas en el Anexo No. 1 del presente contrato.

CLÁUSULA SEGUNDA - VALOR: El valor total del presente contrato es la suma de [VALOR EN LETRAS] ($[VALOR EN NÚMEROS] M/CTE), que EL CONTRATANTE pagará a EL CONTRATISTA de la siguiente manera: [FORMA DE PAGO].

CLÁUSULA TERCERA - PLAZO: El plazo de ejecución del presente contrato será de [NÚMERO] [DÍAS/MESES], contados a partir de la firma del acta de inicio.

CLÁUSULA CUARTA - OBLIGACIONES DE EL CONTRATISTA:
1. Prestar los servicios objeto del contrato con diligencia y calidad.
2. Cumplir con los plazos establecidos.
3. Presentar informes periódicos de avance.
4. Mantener confidencialidad sobre la información recibida.

CLÁUSULA QUINTA - OBLIGACIONES DE EL CONTRATANTE:
1. Pagar el valor del contrato en los términos acordados.
2. Suministrar la información necesaria para la ejecución del contrato.
3. Designar un supervisor del contrato.

CLÁUSULA SEXTA - INDEPENDENCIA: EL CONTRATISTA actuará de manera independiente, sin que exista relación laboral entre las partes.

CLÁUSULA SÉPTIMA - TERMINACIÓN: El presente contrato podrá terminarse por:
a) Mutuo acuerdo de las partes.
b) Incumplimiento de las obligaciones contractuales.
c) Fuerza mayor o caso fortuito.

CLÁUSULA OCTAVA - SOLUCIÓN DE CONTROVERSIAS: Las partes acuerdan que cualquier controversia derivada del presente contrato se solucionará mediante [ARBITRAMENTO/CONCILIACIÓN/JUEZ COMPETENTE].

CLÁUSULA NOVENA - DOMICILIO CONTRACTUAL: Para todos los efectos legales, las partes señalan como domicilio contractual la ciudad de [CIUDAD].

En constancia de lo anterior, se firma el presente contrato en dos (2) ejemplares del mismo tenor, en la ciudad de [CIUDAD], a los [DÍA] días del mes de [MES] de [AÑO].


_____________________________          _____________________________
EL CONTRATANTE                          EL CONTRATISTA
C.C. No. [NÚMERO]                       C.C. No. [NÚMERO]`,
  },
  {
    id: "poder",
    nombre: "Poder General",
    icono: "🔑",
    descripcion: "Poder para representación legal",
    contenido: `PODER GENERAL

Yo, [NOMBRE COMPLETO DEL PODERDANTE], identificado con cédula de ciudadanía No. [NÚMERO] expedida en [LUGAR], en mi calidad de [CARGO O CALIDAD],

OTORGO PODER

A favor de [NOMBRE COMPLETO DEL APODERADO], identificado con cédula de ciudadanía No. [NÚMERO] expedida en [LUGAR], abogado en ejercicio con tarjeta profesional No. [NÚMERO] del Consejo Superior de la Judicatura, para que en mi nombre y representación adelande el trámite de [DESCRIPCIÓN DEL ASUNTO O PROCESO].

FACULTADES

El apoderado queda facultado para:
1. Presentar demandas, contestarlas y reconvención.
2. Interponer recursos ordinarios y extraordinarios.
3. Solicitar pruebas y practicarlas.
4. Celebrar conciliaciones y transacciones.
5. Recibir notificaciones.
6. Sustituir el presente poder, total o parcialmente.
7. Desistir de la acción o del proceso.
8. Percibir sumas de dinero y dar recibos.
9. Realizar todos los actos necesarios para el cumplimiento del mandato.

El presente poder es especial para el asunto indicado y tendrá vigencia hasta tanto no sea revocado expresamente.

En constancia, se firma en la ciudad de [CIUDAD], a los [DÍA] días del mes de [MES] de [AÑO].


_____________________________
[NOMBRE COMPLETO DEL PODERDANTE]
C.C. No. [NÚMERO] de [LUGAR]`,
  },
];

export default function RedaccionPage() {
  const [plantillaSeleccionada, setPlantillaSeleccionada] = useState<string | null>(null);
  const [contenido, setContenido] = useState("");
  const [expedientes, setExpedientes] = useState<ExpedienteResumen[]>([]);
  const [expedienteId, setExpedienteId] = useState<string>("");
  const [cuerpoGuardado, setCuerpoGuardado] = useState<string>("");
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const plantilla = plantillas.find((p) => p.id === plantillaSeleccionada);

  useEffect(() => {
    const cargarLista = async () => {
      try {
        const token = localStorage.getItem("iabogar_token");
        const res = await fetch("/api/v1/expedientes", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setExpedientes(res.ok ? data.expedientes || [] : []);
      } catch {
        setExpedientes([]);
      }
    };
    cargarLista();
  }, []);

  // Al elegir expediente, carga lo que ya tiene guardado en Redacción
  const elegirExpediente = async (id: string) => {
    setExpedienteId(id);
    setCuerpoGuardado("");
    setMensaje(null);
    if (!id) return;
    try {
      const token = localStorage.getItem("iabogar_token");
      const res = await fetch(`/api/v1/expedientes/${id}/fases`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error("No se pudo leer el expediente.");
      const fila = (data.fases || []).find((f: { fase: string }) => f.fase === "redaccion");
      if (fila) {
        const datos = typeof fila.datos === "string" ? JSON.parse(fila.datos) : fila.datos;
        if (typeof datos?.cuerpo === "string") setCuerpoGuardado(datos.cuerpo);
      }
    } catch (err) {
      setMensaje({ tipo: "error", texto: err instanceof Error ? err.message : "Error al cargar el expediente." });
    }
  };

  // Guarda el texto en la fase "redaccion" sin borrar lo demás que tenga la fase
  const guardarEnExpediente = async () => {
    if (!expedienteId) return;
    setGuardando(true);
    setMensaje(null);
    try {
      const token = localStorage.getItem("iabogar_token");
      const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

      const resGet = await fetch(`/api/v1/expedientes/${expedienteId}/fases`, { headers });
      if (!resGet.ok) throw new Error("No se pudo leer el expediente.");
      const dataGet = await resGet.json();
      const fila = (dataGet.fases || []).find((f: { fase: string }) => f.fase === "redaccion");
      let actuales: Record<string, unknown> = {};
      if (fila) {
        try {
          actuales = typeof fila.datos === "string" ? JSON.parse(fila.datos) : fila.datos;
        } catch {
          actuales = {};
        }
      }

      const datos = { ...actuales, cuerpo: contenido };
      if (new TextEncoder().encode(JSON.stringify(datos)).length > MAX_BYTES_FASE) {
        throw new Error("El documento es demasiado largo para guardarlo en el expediente.");
      }

      const res = await fetch(`/api/v1/expedientes/${expedienteId}/fases`, {
        method: "POST",
        headers,
        body: JSON.stringify({ fase: "redaccion", datos }),
      });
      if (!res.ok) throw new Error("No se pudo guardar en el expediente.");

      setCuerpoGuardado(contenido);
      setMensaje({ tipo: "ok", texto: "Documento guardado en el expediente." });
    } catch (err) {
      setMensaje({ tipo: "error", texto: err instanceof Error ? err.message : "Error al guardar." });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/Abogado.jpg')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#07182B]/60 via-[#102B4E]/50 to-[#07182B]/70" />

      <div className="relative z-10 min-h-screen flex flex-col">
        <header className="border-b border-[#C0C0C0]/40 backdrop-blur-md bg-gradient-to-r from-[#07182B]/80 via-[#102B4E]/70 to-[#07182B]/80">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* 🆕 BOTÓN DORADO 3D DE REGRESO */}
              <Link
                href="/dashboard"
                className="px-4 py-2 rounded-xl font-semibold text-[#07182B] flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                  boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                }}
              >
                ← Dashboard
              </Link>
              <div>
                <h1 className="text-xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg">
                  Fase 3: Redacción
                </h1>
                <p className="text-xs text-[#C0C0C0] tracking-wider">
                  Plantillas de documentos jurídicos
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">
          {!plantilla ? (
            <>
              <div className="mb-8">
                <h2 className="text-2xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg mb-2">
                  Selecciona una plantilla
                </h2>
                <p className="text-[#C0C0C0]">
                  Elige el tipo de documento que deseas redactar
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm text-[#C0C0C0] mb-2">
                  Expediente donde se guardará el documento
                </label>
                <select
                  value={expedienteId}
                  onChange={(e) => elegirExpediente(e.target.value)}
                  className="w-full max-w-xl px-4 py-3 rounded-xl text-white outline-none"
                  style={{
                    background: "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                    border: "2px solid #C0C0C0",
                  }}
                >
                  <option value="">— Sin expediente (solo descarga) —</option>
                  {expedientes.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.numero} · {e.cliente}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plantillas.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setPlantillaSeleccionada(p.id);
                      setContenido(p.contenido);
                    }}
                    className="relative rounded-xl border-2 border-[#C0C0C0] p-6 text-left hover:border-[#DAA520] transition-all"
                    style={{
                      background: "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(192,192,192,0.3)",
                    }}
                  >
                    <div className="text-4xl mb-3">{p.icono}</div>
                    <h3 className="text-lg font-serif font-bold bg-gradient-to-r from-[#E4D2A4] to-[#DAA520] bg-clip-text text-transparent mb-2">
                      {p.nombre}
                    </h3>
                    <p className="text-sm text-[#C0C0C0]">{p.descripcion}</p>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-serif font-bold bg-gradient-to-r from-[#E4D2A4] via-[#DAA520] to-[#E4D2A4] bg-clip-text text-transparent drop-shadow-lg">
                    {plantilla.icono} {plantilla.nombre}
                  </h2>
                  <p className="text-sm text-[#C0C0C0]">Edita los campos entre corchetes [ ]</p>
                </div>
                <button
                  onClick={() => setPlantillaSeleccionada(null)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-br from-[#E8E8E8] via-[#C0C0C0] to-[#A8A8A8] border border-[#D3D3D3] text-[#07182B] text-sm font-semibold hover:from-[#F0F0F0] hover:to-[#B0B0B0] transition-all shadow-[0_2px_4px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.5)]"
                >
                  ← Cambiar plantilla
                </button>
              </div>

              <textarea
                value={contenido}
                onChange={(e) => setContenido(e.target.value)}
                rows={25}
                className="w-full px-6 py-4 rounded-xl text-white text-sm font-mono leading-relaxed outline-none focus:ring-2 focus:ring-[#DAA520]/50 resize-y"
                style={{
                  background: "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                  border: "2px solid #C0C0C0",
                  boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), 0 1px 0 rgba(192,192,192,0.3)",
                }}
              />

              {mensaje && (
                <div
                  className={`px-4 py-3 rounded-xl text-sm ${
                    mensaje.tipo === "ok" ? "bg-green-900/60 text-green-200" : "bg-red-900/60 text-red-200"
                  }`}
                >
                  {mensaje.texto}
                </div>
              )}

              {expedienteId && cuerpoGuardado && cuerpoGuardado !== contenido && (
                <button
                  onClick={() => setContenido(cuerpoGuardado)}
                  className="text-sm text-[#DAA520] underline underline-offset-4"
                >
                  Cargar el documento guardado en el expediente
                </button>
              )}

              <div className="flex flex-wrap gap-3">
                {expedienteId && (
                  <button
                    onClick={guardarEnExpediente}
                    disabled={guardando}
                    className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105 active:scale-95 disabled:opacity-60"
                    style={{
                      background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                      boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                    }}
                  >
                    {guardando ? "Guardando..." : "📁 Guardar en el expediente"}
                  </button>
                )}
                <button
                  onClick={() => {
                    const blob = new Blob([contenido], { type: "text/plain" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = `${plantilla.nombre.toLowerCase().replace(/ /g, "_")}.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all"
                  style={{
                    background: "linear-gradient(180deg, #F0E68C 0%, #DAA520 40%, #B8860B 100%)",
                    border: "2px solid #E4D2A4",
                    boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4), inset 0 1px 0 rgba(255,255,255,0.5)",
                  }}
                >
                  💾 Descargar documento
                </button>
                {/* 🆕 BOTÓN DORADO 3D PARA IR A REVISIÓN */}
                <Link
                  href="/dashboard/revision"
                  className="px-6 py-3 rounded-xl font-semibold text-[#07182B] transition-all hover:scale-105 active:scale-95"
                  style={{
                    background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 40%, #B8860B 100%)",
                    boxShadow: "0 4px 0 #8B6914, 0 8px 16px rgba(218,165,32,0.4)",
                  }}
                >
                  ⚖️ Ir a Revisión
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}