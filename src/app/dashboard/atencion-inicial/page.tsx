"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Plus,
  RefreshCw,
  Trash2,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import MarcoGestion from "@/components/gestion/MarcoGestion";
import {
  CLASE_BOTON_DORADO,
  CLASE_BOTON_PELIGRO,
  CLASE_BOTON_SECUNDARIO,
  CLASE_CAMPO,
  CLASE_ETIQUETA,
  ESTILO_BOTON_DORADO,
  ESTILO_BOTON_PELIGRO,
  ESTILO_BOTON_SECUNDARIO,
  ESTILO_CAMPO,
  ESTILO_PANEL_ACRILICO,
  ESTILO_PANEL_SUAVE,
  ESTILO_SELECT,
} from "@/components/gestion/estilos";
import {
  MATERIAS_ATENCION,
  etiquetaDecision,
  etiquetaMateria,
  formatearFechaCorta,
} from "@/lib/gestion-casos";
import type { AtencionInicial, DecisionAtencion } from "@/lib/gestion-casos";

interface ExpedienteResumen {
  id: string;
  numero: string;
  cliente: string;
  asunto: string;
  estado: string;
}

interface FormAtencion {
  cliente: string;
  cedula: string;
  telefono: string;
  email: string;
  materia: string;
  asunto: string;
  hechos: string;
  conflicto_interes: boolean;
  detalle_conflicto: string;
  revision_terminos: string;
  honorarios: string;
}

const FORM_VACIO: FormAtencion = {
  cliente: "",
  cedula: "",
  telefono: "",
  email: "",
  materia: "",
  asunto: "",
  hechos: "",
  conflicto_interes: false,
  detalle_conflicto: "",
  revision_terminos: "",
  honorarios: "",
};

interface EstadoAceptar {
  atencion: AtencionInicial;
  modo: "nuevo" | "existente";
  numero: string;
  juzgado: string;
  ciudad: string;
  radicado: string;
  consentimiento: boolean;
  expediente_existente_id: string;
}

interface EstadoRechazar {
  atencion: AtencionInicial;
  motivo: string;
}

type Mensaje = { tipo: "ok" | "error"; texto: string } | null;

const ESTILO_MODAL = {
  background: "rgba(15, 35, 68, 0.97)",
  boxShadow: "0 25px 50px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.15)",
};

const COLOR_DECISION: Record<DecisionAtencion, string> = {
  pendiente: "bg-amber-500/15 text-amber-200 border-amber-400/40",
  aceptada: "bg-emerald-500/15 text-emerald-200 border-emerald-400/40",
  rechazada: "bg-rose-500/15 text-rose-200 border-rose-400/40",
};

const ICONO_DECISION: Record<DecisionAtencion, ReactNode> = {
  pendiente: <ClipboardCheck className="w-3.5 h-3.5" />,
  aceptada: <CheckCircle2 className="w-3.5 h-3.5" />,
  rechazada: <XCircle className="w-3.5 h-3.5" />,
};

const CEDULA_VALIDA = /^\d{6,12}$/;
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AtencionInicialPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [atenciones, setAtenciones] = useState<AtencionInicial[]>([]);
  const [expedientes, setExpedientes] = useState<ExpedienteResumen[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [form, setForm] = useState<FormAtencion>(FORM_VACIO);
  const [guardando, setGuardando] = useState(false);

  const [mensaje, setMensaje] = useState<Mensaje>(null);
  const [aceptar, setAceptar] = useState<EstadoAceptar | null>(null);
  const [errorAceptar, setErrorAceptar] = useState("");
  const [procesandoAceptar, setProcesandoAceptar] = useState(false);
  const [rechazar, setRechazar] = useState<EstadoRechazar | null>(null);
  const [errorRechazar, setErrorRechazar] = useState("");
  const [procesandoRechazar, setProcesandoRechazar] = useState(false);
  const [ocupadaId, setOcupadaId] = useState<string | null>(null);

  const cargar = useCallback(async (tk: string) => {
    try {
      const headers = { Authorization: `Bearer ${tk}` };
      const [resA, resE] = await Promise.all([
        fetch("/api/v1/atenciones-iniciales", { headers }),
        fetch("/api/v1/expedientes", { headers }),
      ]);
      const dataA = await resA.json().catch(() => ({}));
      const dataE = await resE.json().catch(() => ({}));
      if (!resA.ok) {
        throw new Error(dataA.message || "No se pudieron cargar las atenciones iniciales.");
      }
      setAtenciones(Array.isArray(dataA.atenciones) ? dataA.atenciones : []);
      setExpedientes(resE.ok && Array.isArray(dataE.expedientes) ? dataE.expedientes : []);
      setErrorCarga("");
    } catch (err) {
      setErrorCarga(err instanceof Error ? err.message : "Error de conexión con el servidor.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    const iniciar = async () => {
      const tk = localStorage.getItem("iabogar_token");
      if (!tk) {
        router.push("/login");
        return;
      }
      await cargar(tk);
      setToken(tk);
    };
    void iniciar();
  }, [cargar, router]);

  const conteos = useMemo(
    () => ({
      pendientes: atenciones.filter((a) => a.decision === "pendiente").length,
      aceptadas: atenciones.filter((a) => a.decision === "aceptada").length,
      rechazadas: atenciones.filter((a) => a.decision === "rechazada").length,
    }),
    [atenciones]
  );

  const expedientesDisponibles = useMemo(
    () => expedientes.filter((e) => e.estado !== "cerrado" && e.estado !== "archivado"),
    [expedientes]
  );

  const actualizarCampo = <K extends keyof FormAtencion>(campo: K, valor: FormAtencion[K]) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  };

  const guardarConsulta = async (e: FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setMensaje(null);

    const cliente = form.cliente.trim();
    const asunto = form.asunto.trim();
    if (cliente.length < 2) {
      setMensaje({ tipo: "error", texto: "Escribe el nombre del cliente o consultante." });
      return;
    }
    if (asunto.length < 3) {
      setMensaje({ tipo: "error", texto: "Escribe el asunto de la consulta." });
      return;
    }
    if (form.cedula.trim() && !CEDULA_VALIDA.test(form.cedula.trim())) {
      setMensaje({ tipo: "error", texto: "La cédula debe tener entre 6 y 12 dígitos (o déjala vacía)." });
      return;
    }
    if (form.email.trim() && !EMAIL_VALIDO.test(form.email.trim())) {
      setMensaje({ tipo: "error", texto: "El email no tiene un formato válido." });
      return;
    }
    if (form.conflicto_interes && form.detalle_conflicto.trim().length < 3) {
      setMensaje({
        tipo: "error",
        texto: "Describe brevemente el conflicto de interés (o desmarca la casilla).",
      });
      return;
    }

    setGuardando(true);
    try {
      const res = await fetch("/api/v1/atenciones-iniciales", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ...form,
          cliente,
          asunto,
          cedula: form.cedula.trim(),
          telefono: form.telefono.trim(),
          email: form.email.trim(),
          hechos: form.hechos.trim(),
          detalle_conflicto: form.conflicto_interes ? form.detalle_conflicto.trim() : "",
          revision_terminos: form.revision_terminos.trim(),
          honorarios: form.honorarios.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const detalle = Array.isArray(data.details) ? data.details[0]?.message : "";
        throw new Error(data.message || detalle || "No se pudo registrar la consulta.");
      }
      setForm(FORM_VACIO);
      await cargar(token);
      setMensaje({ tipo: "ok", texto: "Consulta registrada. Ahora puedes aceptarla o rechazarla." });
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err instanceof Error ? err.message : "Error de conexión con el servidor.",
      });
    } finally {
      setGuardando(false);
    }
  };

  const abrirAceptar = (atencion: AtencionInicial) => {
    setErrorAceptar("");
    setMensaje(null);
    const numeroSugerido = `EXP-${new Date().getFullYear()}-${String(expedientes.length + 1).padStart(3, "0")}`;
    setAceptar({
      atencion,
      modo: "nuevo",
      numero: numeroSugerido,
      juzgado: "",
      ciudad: "",
      radicado: "",
      consentimiento: false,
      expediente_existente_id: expedientesDisponibles[0]?.id || "",
    });
  };

  const confirmarAceptar = async () => {
    if (!aceptar || !token || procesandoAceptar) return;
    setErrorAceptar("");
    const { atencion } = aceptar;
    if (atencion.conflicto_interes) {
      setErrorAceptar("Esta consulta tiene un conflicto de interés registrado; no se puede aceptar.");
      return;
    }

    setProcesandoAceptar(true);
    try {
      let expedienteId = "";
      let numeroExpediente = "";
      let creado = false;

      if (aceptar.modo === "nuevo") {
        const numero = aceptar.numero.trim();
        if (!numero) throw new Error("Escribe el número del expediente.");
        const resExp = await fetch("/api/v1/expedientes", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            numero,
            cliente: atencion.cliente,
            asunto: atencion.asunto,
            juzgado: aceptar.juzgado.trim(),
            ciudad: aceptar.ciudad.trim(),
            radicado: aceptar.radicado.trim(),
            cedula_cliente: CEDULA_VALIDA.test(atencion.cedula) ? atencion.cedula : "",
            consentimiento: aceptar.consentimiento,
          }),
        });
        const dataExp = await resExp.json().catch(() => ({}));
        if (!resExp.ok) {
          const detalle = Array.isArray(dataExp.details) ? dataExp.details[0]?.message : "";
          throw new Error(dataExp.message || detalle || "No se pudo crear el expediente.");
        }
        expedienteId = String(dataExp.expediente?.id || "");
        numeroExpediente = String(dataExp.expediente?.numero || numero);
        creado = true;
        if (!expedienteId) throw new Error("El expediente se creó pero no devolvió su identificador.");
      } else {
        const elegido = expedientesDisponibles.find((x) => x.id === aceptar.expediente_existente_id);
        if (!elegido) throw new Error("Elige un expediente existente para vincular la consulta.");
        expedienteId = elegido.id;
        numeroExpediente = elegido.numero;
      }

      const resPatch = await fetch(`/api/v1/atenciones-iniciales/${atencion.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          decision: "aceptada",
          expediente_id: expedienteId,
          numero_expediente: numeroExpediente,
        }),
      });
      const dataPatch = await resPatch.json().catch(() => ({}));
      if (!resPatch.ok) {
        throw new Error(
          dataPatch.message ||
            (creado
              ? `El expediente ${numeroExpediente} quedó creado, pero no se pudo marcar la consulta como aceptada.`
              : "No se pudo marcar la consulta como aceptada.")
        );
      }

      setAceptar(null);
      await cargar(token);
      setMensaje({
        tipo: "ok",
        texto: `Caso aceptado. Expediente ${numeroExpediente} ${creado ? "creado" : "vinculado"}.`,
      });
    } catch (err) {
      setErrorAceptar(err instanceof Error ? err.message : "Error de conexión con el servidor.");
    } finally {
      setProcesandoAceptar(false);
    }
  };

  const confirmarRechazo = async () => {
    if (!rechazar || !token || procesandoRechazar) return;
    setErrorRechazar("");
    const motivo = rechazar.motivo.trim();
    if (motivo.length < 3) {
      setErrorRechazar("Escribe el motivo del rechazo (mínimo 3 caracteres).");
      return;
    }
    setProcesandoRechazar(true);
    try {
      const res = await fetch(`/api/v1/atenciones-iniciales/${rechazar.atencion.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision: "rechazada", motivo_decision: motivo }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "No se pudo rechazar la consulta.");
      setRechazar(null);
      await cargar(token);
      setMensaje({ tipo: "ok", texto: "Consulta marcada como rechazada." });
    } catch (err) {
      setErrorRechazar(err instanceof Error ? err.message : "Error de conexión con el servidor.");
    } finally {
      setProcesandoRechazar(false);
    }
  };

  const volverAPendiente = async (atencion: AtencionInicial) => {
    if (!token) return;
    setOcupadaId(atencion.id);
    setMensaje(null);
    try {
      const res = await fetch(`/api/v1/atenciones-iniciales/${atencion.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ decision: "pendiente", motivo_decision: "" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "No se pudo reabrir la consulta.");
      await cargar(token);
      setMensaje({ tipo: "ok", texto: `La consulta de ${atencion.cliente} volvió a quedar pendiente.` });
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err instanceof Error ? err.message : "Error de conexión con el servidor.",
      });
    } finally {
      setOcupadaId(null);
    }
  };

  const eliminarAtencion = async (atencion: AtencionInicial) => {
    if (!token) return;
    const aviso = atencion.expediente_id
      ? `¿Eliminar el registro de la consulta de ${atencion.cliente}? El expediente ${atencion.numero_expediente || "vinculado"} no se elimina.`
      : `¿Eliminar el registro de la consulta de ${atencion.cliente}?`;
    if (!window.confirm(aviso)) return;
    setOcupadaId(atencion.id);
    setMensaje(null);
    try {
      const res = await fetch(`/api/v1/atenciones-iniciales/${atencion.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "No se pudo eliminar el registro.");
      await cargar(token);
      setMensaje({ tipo: "ok", texto: "Registro de consulta eliminado." });
    } catch (err) {
      setMensaje({
        tipo: "error",
        texto: err instanceof Error ? err.message : "Error de conexión con el servidor.",
      });
    } finally {
      setOcupadaId(null);
    }
  };

  const recargar = async () => {
    if (!token) return;
    setCargando(true);
    setMensaje(null);
    await cargar(token);
  };

  return (
    <MarcoGestion
      titulo="Atención inicial"
      subtitulo="Consulta y aceptación del caso: primer contacto, verificación y decisión"
      acciones={
        <button
          type="button"
          onClick={recargar}
          disabled={cargando || !token}
          className={CLASE_BOTON_SECUNDARIO}
          style={ESTILO_BOTON_SECUNDARIO}
        >
          <RefreshCw className={`w-4 h-4 ${cargando ? "animate-spin" : ""}`} />
          Actualizar
        </button>
      }
    >
      {/* Flujo de la etapa */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        {[
          "1 · Registra la consulta y el relato del cliente",
          "2 · Verifica conflicto de interés y términos",
          "3 · Acepta (crea o vincula expediente) o rechaza",
        ].map((paso) => (
          <div
            key={paso}
            className="rounded-2xl px-4 py-3 text-sm text-white/85"
            style={ESTILO_PANEL_SUAVE}
          >
            {paso}
          </div>
        ))}
      </div>

      {mensaje && (
        <div
          role="status"
          className={`mb-6 rounded-xl border px-4 py-3 text-sm ${
            mensaje.tipo === "ok"
              ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-100"
              : "border-rose-400/40 bg-rose-500/10 text-rose-100"
          }`}
        >
          {mensaje.texto}
        </div>
      )}

      {errorCarga && (
        <div className="mb-6 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {errorCarga}
        </div>
      )}

      {/* Formulario de nueva consulta */}
      <section className="rounded-2xl p-6 mb-8" style={ESTILO_PANEL_ACRILICO}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-serif font-bold text-white flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-[#E4D2A4]" />
              Registrar consulta
            </h2>
            <p className="text-sm text-white/60 mt-1">
              Guarda los datos de la atención inicial antes de decidir si el caso se acepta.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-full border border-amber-400/40 bg-amber-500/15 text-amber-200 font-semibold">
              Pendientes: {conteos.pendientes}
            </span>
            <span className="px-3 py-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-200 font-semibold">
              Aceptadas: {conteos.aceptadas}
            </span>
            <span className="px-3 py-1 rounded-full border border-rose-400/40 bg-rose-500/15 text-rose-200 font-semibold">
              Rechazadas: {conteos.rechazadas}
            </span>
          </div>
        </div>

        <form onSubmit={guardarConsulta} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="at-cliente" className={CLASE_ETIQUETA}>
                Cliente o consultante *
              </label>
              <input
                id="at-cliente"
                type="text"
                value={form.cliente}
                onChange={(e) => actualizarCampo("cliente", e.target.value)}
                placeholder="Nombre completo"
                className={CLASE_CAMPO}
                style={ESTILO_CAMPO}
                maxLength={160}
              />
            </div>
            <div>
              <label htmlFor="at-cedula" className={CLASE_ETIQUETA}>
                Cédula (opcional)
              </label>
              <input
                id="at-cedula"
                type="text"
                inputMode="numeric"
                value={form.cedula}
                onChange={(e) => actualizarCampo("cedula", e.target.value.replace(/\D/g, "").slice(0, 12))}
                placeholder="Solo números, 6 a 12 dígitos"
                className={CLASE_CAMPO}
                style={ESTILO_CAMPO}
              />
            </div>
            <div>
              <label htmlFor="at-telefono" className={CLASE_ETIQUETA}>
                Teléfono (opcional)
              </label>
              <input
                id="at-telefono"
                type="tel"
                value={form.telefono}
                onChange={(e) => actualizarCampo("telefono", e.target.value)}
                placeholder="Celular o fijo"
                className={CLASE_CAMPO}
                style={ESTILO_CAMPO}
                maxLength={40}
              />
            </div>
            <div>
              <label htmlFor="at-email" className={CLASE_ETIQUETA}>
                Email (opcional)
              </label>
              <input
                id="at-email"
                type="email"
                value={form.email}
                onChange={(e) => actualizarCampo("email", e.target.value)}
                placeholder="correo@ejemplo.com"
                className={CLASE_CAMPO}
                style={ESTILO_CAMPO}
                maxLength={160}
              />
            </div>
            <div>
              <label htmlFor="at-materia" className={CLASE_ETIQUETA}>
                Materia
              </label>
              <select
                id="at-materia"
                value={form.materia}
                onChange={(e) => actualizarCampo("materia", e.target.value)}
                className={CLASE_CAMPO}
                style={ESTILO_SELECT}
              >
                <option value="" className="text-[#07182B]">
                  Selecciona una materia
                </option>
                {MATERIAS_ATENCION.map((m) => (
                  <option key={m.id} value={m.id} className="text-[#07182B]">
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="at-asunto" className={CLASE_ETIQUETA}>
                Asunto de la consulta *
              </label>
              <input
                id="at-asunto"
                type="text"
                value={form.asunto}
                onChange={(e) => actualizarCampo("asunto", e.target.value)}
                placeholder="Ej.: Despido sin justa causa"
                className={CLASE_CAMPO}
                style={ESTILO_CAMPO}
                maxLength={240}
              />
            </div>
          </div>

          <div>
            <label htmlFor="at-hechos" className={CLASE_ETIQUETA}>
              Relato de la consulta (hechos)
            </label>
            <textarea
              id="at-hechos"
              value={form.hechos}
              onChange={(e) => actualizarCampo("hechos", e.target.value)}
              placeholder="Resumen de lo que narra el cliente: fechas, hechos, pretensiones y documentos que aporta..."
              rows={4}
              className={`${CLASE_CAMPO} resize-y`}
              style={ESTILO_CAMPO}
              maxLength={8000}
            />
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4 space-y-3">
            <label className="flex items-start gap-3 text-sm text-white/85 cursor-pointer">
              <input
                id="at-conflicto"
                type="checkbox"
                checked={form.conflicto_interes}
                onChange={(e) => actualizarCampo("conflicto_interes", e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#DAA520]"
              />
              <span>
                <span className="font-semibold text-[#E4D2A4]">Hay conflicto de interés</span> con otra parte,
                un cliente anterior o un asunto relacionado. Si se marca, el caso no podrá aceptarse hasta
                resolverlo.
              </span>
            </label>
            {form.conflicto_interes && (
              <div>
                <label htmlFor="at-detalle-conflicto" className={CLASE_ETIQUETA}>
                  Detalle del conflicto de interés *
                </label>
                <textarea
                  id="at-detalle-conflicto"
                  value={form.detalle_conflicto}
                  onChange={(e) => actualizarCampo("detalle_conflicto", e.target.value)}
                  placeholder="Describe el conflicto detectado y cómo se verificó"
                  rows={2}
                  className={`${CLASE_CAMPO} resize-y`}
                  style={ESTILO_CAMPO}
                  maxLength={2000}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="at-terminos" className={CLASE_ETIQUETA}>
                Términos, prescripción o caducidad
              </label>
              <textarea
                id="at-terminos"
                value={form.revision_terminos}
                onChange={(e) => actualizarCampo("revision_terminos", e.target.value)}
                placeholder="Ej.: prescripción de 3 años (art. 488 CST); revisar fecha de hechos..."
                rows={2}
                className={`${CLASE_CAMPO} resize-y`}
                style={ESTILO_CAMPO}
                maxLength={2000}
              />
            </div>
            <div>
              <label htmlFor="at-honorarios" className={CLASE_ETIQUETA}>
                Honorarios acordados o propuestos
              </label>
              <textarea
                id="at-honorarios"
                value={form.honorarios}
                onChange={(e) => actualizarCampo("honorarios", e.target.value)}
                placeholder="Ej.: cuota fija de $..., o pacto de éxito del ...%"
                rows={2}
                className={`${CLASE_CAMPO} resize-y`}
                style={ESTILO_CAMPO}
                maxLength={1000}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={guardando || !token}
              className={CLASE_BOTON_DORADO}
              style={ESTILO_BOTON_DORADO}
            >
              <Plus className="w-4 h-4" />
              {guardando ? "Guardando..." : "Registrar consulta"}
            </button>
            {(form.cliente || form.asunto || form.hechos) && (
              <button
                type="button"
                onClick={() => setForm(FORM_VACIO)}
                disabled={guardando}
                className={CLASE_BOTON_SECUNDARIO}
                style={ESTILO_BOTON_SECUNDARIO}
              >
                Limpiar formulario
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Consultas registradas */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-serif font-bold text-white drop-shadow-md flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#E4D2A4]" />
            Consultas registradas
            <span className="text-sm font-normal text-white/50">({atenciones.length})</span>
          </h2>
        </div>

        {cargando ? (
          <p className="text-sm text-white/65">Cargando consultas...</p>
        ) : atenciones.length === 0 ? (
          <div className="rounded-2xl border border-white/20 p-10 text-center" style={ESTILO_PANEL_ACRILICO}>
            <div className="text-5xl mb-3">📝</div>
            <h3 className="text-lg font-serif font-bold text-white mb-1">Aún no hay consultas registradas</h3>
            <p className="text-sm text-white/60">
              Registra la primera consulta en el formulario de arriba para iniciar el ciclo de atención.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {atenciones.map((a) => {
              const decision = (a.decision || "pendiente") as DecisionAtencion;
              const ocupada = ocupadaId === a.id;
              return (
                <article
                  key={a.id}
                  data-atencion-id={a.id}
                  className="rounded-2xl p-5"
                  style={ESTILO_PANEL_SUAVE}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <h3 className="text-base font-bold text-white break-words">{a.cliente}</h3>
                        <span
                          data-decision={decision}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${COLOR_DECISION[decision] || COLOR_DECISION.pendiente}`}
                        >
                          {ICONO_DECISION[decision] || ICONO_DECISION.pendiente}
                          {etiquetaDecision(decision)}
                        </span>
                        {a.materia && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 border border-white/20 text-white/80">
                            {etiquetaMateria(a.materia)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-white/90">{a.asunto}</p>
                      <p className="text-xs text-white/45 mt-1">
                        Consulta del {formatearFechaCorta(a.created_at)}
                        {a.cedula ? ` · C.C. ${a.cedula}` : ""}
                        {a.telefono ? ` · Tel. ${a.telefono}` : ""}
                        {a.email ? ` · ${a.email}` : ""}
                      </p>
                    </div>
                  </div>

                  {a.hechos && (
                    <p className="mt-3 text-sm text-white/75 whitespace-pre-line leading-relaxed">{a.hechos}</p>
                  )}

                  {a.conflicto_interes === 1 && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-100">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>
                        <span className="font-semibold">Conflicto de interés:</span>{" "}
                        {a.detalle_conflicto || "registrado"}
                      </span>
                    </div>
                  )}

                  {(a.revision_terminos || a.honorarios) && (
                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                      {a.revision_terminos && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#E4D2A4]/80 mb-0.5">
                            Términos y prescripción
                          </p>
                          <p className="text-white/75 whitespace-pre-line">{a.revision_terminos}</p>
                        </div>
                      )}
                      {a.honorarios && (
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-[#E4D2A4]/80 mb-0.5">
                            Honorarios
                          </p>
                          <p className="text-white/75 whitespace-pre-line">{a.honorarios}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {a.decision === "rechazada" && a.motivo_decision && (
                    <p className="mt-3 text-sm text-rose-100/90">
                      <span className="font-semibold">Motivo del rechazo:</span> {a.motivo_decision}
                    </p>
                  )}

                  {a.decision === "aceptada" && a.expediente_id && (
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/dashboard/expediente/${a.expediente_id}`}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:scale-[1.02]"
                        style={{
                          background: "linear-gradient(180deg, rgba(52,211,153,0.4) 0%, rgba(5,150,105,0.5) 100%)",
                          border: "1px solid rgba(110,231,183,0.6)",
                        }}
                      >
                        <ExternalLink className="w-4 h-4" />
                        Abrir expediente {a.numero_expediente || ""}
                      </Link>
                      <span className="text-xs text-white/55">
                        El caso pasó a la etapa de Investigación.
                      </span>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {decision === "pendiente" && (
                      <>
                        <button
                          type="button"
                          onClick={() => abrirAceptar(a)}
                          disabled={ocupada}
                          className={CLASE_BOTON_DORADO}
                          style={ESTILO_BOTON_DORADO}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Aceptar y crear expediente
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setErrorRechazar("");
                            setRechazar({ atencion: a, motivo: "" });
                          }}
                          disabled={ocupada}
                          className={CLASE_BOTON_SECUNDARIO}
                          style={ESTILO_BOTON_SECUNDARIO}
                        >
                          <XCircle className="w-4 h-4" />
                          Rechazar
                        </button>
                      </>
                    )}
                    {decision === "rechazada" && (
                      <button
                        type="button"
                        onClick={() => volverAPendiente(a)}
                        disabled={ocupada}
                        className={CLASE_BOTON_SECUNDARIO}
                        style={ESTILO_BOTON_SECUNDARIO}
                      >
                        <RefreshCw className={`w-4 h-4 ${ocupada ? "animate-spin" : ""}`} />
                        Volver a pendiente
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => eliminarAtencion(a)}
                      disabled={ocupada}
                      className={CLASE_BOTON_PELIGRO}
                      style={ESTILO_BOTON_PELIGRO}
                      title="Elimina solo el registro de la consulta; el expediente no se borra"
                    >
                      <Trash2 className="w-4 h-4" />
                      Eliminar registro
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ===== MODAL ACEPTAR CASO ===== */}
      {aceptar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={() => !procesandoAceptar && setAceptar(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Aceptar el caso"
        >
          <div
            className="rounded-2xl border border-white/25 p-6 max-w-lg w-full max-h-[92vh] overflow-y-auto"
            style={ESTILO_MODAL}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-white">Aceptar el caso</h2>
                <p className="text-sm text-[#E4D2A4]">
                  {aceptar.atencion.cliente} · {aceptar.atencion.asunto}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAceptar(null)}
                disabled={procesandoAceptar}
                className="text-white/60 hover:text-white disabled:opacity-50"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {aceptar.atencion.conflicto_interes === 1 ? (
              <>
                <div className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100 mb-4">
                  <span className="font-semibold">No se puede aceptar:</span> la consulta tiene un conflicto de
                  interés registrado
                  {aceptar.atencion.detalle_conflicto ? ` (${aceptar.atencion.detalle_conflicto})` : ""}. Resuélvelo
                  o rechaza el caso.
                </div>
                <p className="text-sm text-white/65 mb-4">
                  Si el conflicto ya no existe, elimina el registro y vuelve a registrar la consulta sin la marca
                  de conflicto.
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setAceptar(null)}
                    className={CLASE_BOTON_SECUNDARIO}
                    style={ESTILO_BOTON_SECUNDARIO}
                  >
                    Cerrar
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2 mb-4">
                  <label className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2.5 text-sm text-white cursor-pointer">
                    <input
                      type="radio"
                      name="modo-aceptar"
                      checked={aceptar.modo === "nuevo"}
                      onChange={() => setAceptar({ ...aceptar, modo: "nuevo" })}
                      className="accent-[#DAA520]"
                    />
                    Crear un expediente nuevo
                  </label>
                  <label
                    className={`flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2.5 text-sm text-white ${
                      expedientesDisponibles.length === 0 ? "opacity-50" : "cursor-pointer"
                    }`}
                  >
                    <input
                      type="radio"
                      name="modo-aceptar"
                      checked={aceptar.modo === "existente"}
                      disabled={expedientesDisponibles.length === 0}
                      onChange={() => setAceptar({ ...aceptar, modo: "existente" })}
                      className="accent-[#DAA520]"
                    />
                    Vincular a un expediente existente
                    {expedientesDisponibles.length === 0 && (
                      <span className="text-xs text-white/55">(no tienes expedientes disponibles)</span>
                    )}
                  </label>
                </div>

                {aceptar.modo === "nuevo" ? (
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="ac-numero" className={CLASE_ETIQUETA}>
                        Número de expediente *
                      </label>
                      <input
                        id="ac-numero"
                        type="text"
                        value={aceptar.numero}
                        onChange={(e) => setAceptar({ ...aceptar, numero: e.target.value })}
                        placeholder="EXP-2026-001"
                        className={CLASE_CAMPO}
                        style={ESTILO_CAMPO}
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="ac-juzgado" className={CLASE_ETIQUETA}>
                          Juzgado o entidad
                        </label>
                        <input
                          id="ac-juzgado"
                          type="text"
                          value={aceptar.juzgado}
                          onChange={(e) => setAceptar({ ...aceptar, juzgado: e.target.value })}
                          placeholder="Opcional"
                          className={CLASE_CAMPO}
                          style={ESTILO_CAMPO}
                        />
                      </div>
                      <div>
                        <label htmlFor="ac-ciudad" className={CLASE_ETIQUETA}>
                          Ciudad
                        </label>
                        <input
                          id="ac-ciudad"
                          type="text"
                          value={aceptar.ciudad}
                          onChange={(e) => setAceptar({ ...aceptar, ciudad: e.target.value })}
                          placeholder="Opcional"
                          className={CLASE_CAMPO}
                          style={ESTILO_CAMPO}
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="ac-radicado" className={CLASE_ETIQUETA}>
                        Radicado (23 dígitos, opcional)
                      </label>
                      <input
                        id="ac-radicado"
                        type="text"
                        inputMode="numeric"
                        maxLength={23}
                        value={aceptar.radicado}
                        onChange={(e) =>
                          setAceptar({ ...aceptar, radicado: e.target.value.replace(/\D/g, "").slice(0, 23) })
                        }
                        placeholder="23 dígitos para poder monitorearlo"
                        className={CLASE_CAMPO}
                        style={ESTILO_CAMPO}
                      />
                    </div>
                    <label className="flex items-start gap-2 text-xs text-[#E4D2A4] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aceptar.consentimiento}
                        onChange={(e) => setAceptar({ ...aceptar, consentimiento: e.target.checked })}
                        className="mt-0.5 accent-[#DAA520]"
                      />
                      El cliente autorizó consultar sus procesos judiciales (necesario para el monitoreo judicial).
                    </label>
                  </div>
                ) : (
                  <div>
                    <label htmlFor="ac-expediente" className={CLASE_ETIQUETA}>
                      Expediente existente *
                    </label>
                    <select
                      id="ac-expediente"
                      value={aceptar.expediente_existente_id}
                      onChange={(e) => setAceptar({ ...aceptar, expediente_existente_id: e.target.value })}
                      className={CLASE_CAMPO}
                      style={ESTILO_SELECT}
                    >
                      <option value="" className="text-[#07182B]">
                        Selecciona un expediente
                      </option>
                      {expedientesDisponibles.map((exp) => (
                        <option key={exp.id} value={exp.id} className="text-[#07182B]">
                          {exp.numero} · {exp.cliente} — {exp.asunto}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <p className="mt-4 text-xs text-white/55">
                  Al aceptar, la consulta queda como <span className="text-white/80 font-semibold">Aceptada</span>{" "}
                  y el expediente queda listo para continuar con la Investigación.
                </p>

                {errorAceptar && (
                  <p role="alert" className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                    {errorAceptar}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setAceptar(null)}
                    disabled={procesandoAceptar}
                    className={CLASE_BOTON_SECUNDARIO}
                    style={ESTILO_BOTON_SECUNDARIO}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={confirmarAceptar}
                    disabled={procesandoAceptar}
                    className={CLASE_BOTON_DORADO}
                    style={ESTILO_BOTON_DORADO}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {procesandoAceptar
                      ? "Procesando..."
                      : aceptar.modo === "nuevo"
                      ? "Aceptar y crear expediente"
                      : "Aceptar y vincular"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ===== MODAL RECHAZAR CONSULTA ===== */}
      {rechazar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(8px)" }}
          onClick={() => !procesandoRechazar && setRechazar(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Rechazar consulta"
        >
          <div
            className="rounded-2xl border border-white/25 p-6 max-w-md w-full"
            style={ESTILO_MODAL}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-serif font-bold text-white">Rechazar consulta</h2>
                <p className="text-sm text-[#E4D2A4]">
                  {rechazar.atencion.cliente} · {rechazar.atencion.asunto}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRechazar(null)}
                disabled={procesandoRechazar}
                className="text-white/60 hover:text-white disabled:opacity-50"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <label htmlFor="re-motivo" className={CLASE_ETIQUETA}>
              Motivo del rechazo *
            </label>
            <textarea
              id="re-motivo"
              value={rechazar.motivo}
              onChange={(e) => setRechazar({ ...rechazar, motivo: e.target.value })}
              placeholder="Ej.: el asunto no es de nuestra competencia, prescripción consumada, conflicto de interés..."
              rows={3}
              className={`${CLASE_CAMPO} resize-y`}
              style={ESTILO_CAMPO}
              maxLength={2000}
            />
            {errorRechazar && (
              <p role="alert" className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                {errorRechazar}
              </p>
            )}
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setRechazar(null)}
                disabled={procesandoRechazar}
                className={CLASE_BOTON_SECUNDARIO}
                style={ESTILO_BOTON_SECUNDARIO}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarRechazo}
                disabled={procesandoRechazar}
                className={CLASE_BOTON_DORADO}
                style={ESTILO_BOTON_DORADO}
              >
                <XCircle className="w-4 h-4" />
                {procesandoRechazar ? "Guardando..." : "Confirmar rechazo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </MarcoGestion>
  );
}
