"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  Crown,
  Link2,
  Plus,
  RefreshCw,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { MiembroEquipo, ROLES_EQUIPO } from "@/lib/agenda";

interface Props {
  token: string;
  firmaId: string;
  usuario: { id: string; nombre: string };
  onEquipoCambio?: () => void;
}

interface Propietario {
  id: string;
  nombre: string;
  email?: string;
}

const inputBase =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none transition-colors focus:border-[#DAA520]/60 focus:bg-white/10";
const labelBase = "mb-1 block text-[10px] font-bold uppercase tracking-widest text-[#E4D2A4]/75";

export default function PanelEquipo({ token, firmaId, usuario, onEquipoCambio }: Props) {
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [permiso, setPermiso] = useState<"editar" | "leer">("leer");
  const [propietario, setPropietario] = useState<Propietario | null>(null);
  const [equipo, setEquipo] = useState<any[]>([]);
  const [ocupado, setOcupado] = useState(false);

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [rol, setRol] = useState("abogado");
  const [permisoNuevo, setPermisoNuevo] = useState("leer");

  const esTitular = propietario?.id === usuario.id;

  const cargar = useCallback(async () => {
    if (!token) return;
    setCargando(true);
    setError("");
    try {
      const query = firmaId ? `?firma_id=${encodeURIComponent(firmaId)}` : "";
      const res = await fetch(`/api/v1/agenda/equipo${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo cargar el equipo.");
        return;
      }
      setPermiso(data.permiso === "editar" ? "editar" : "leer");
      setPropietario(data.propietario || null);
      setEquipo(data.equipo || []);
    } catch {
      setError("Error de conexión al cargar el equipo.");
    } finally {
      setCargando(false);
    }
  }, [token, firmaId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const invitar = async () => {
    setError("");
    setAviso("");
    if (!nombre.trim()) {
      setError("Escribe el nombre del integrante.");
      return;
    }
    setOcupado(true);
    try {
      const res = await fetch("/api/v1/agenda/equipo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firma_id: firmaId || usuario.id,
          nombre: nombre.trim(),
          email: email.trim(),
          rol,
          permiso: permisoNuevo,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo agregar al integrante.");
        return;
      }
      setAviso(
        data.vinculado
          ? `${nombre.trim()} quedó vinculado a su cuenta y ya puede ver la agenda compartida.`
          : `${nombre.trim()} fue agregado. Cuando se registre con el correo ${email || "indicado"} verá la agenda compartida automáticamente.`
      );
      setNombre("");
      setEmail("");
      setRol("abogado");
      setPermisoNuevo("leer");
      await cargar();
      onEquipoCambio?.();
    } catch {
      setError("Error de conexión al agregar al integrante.");
    } finally {
      setOcupado(false);
    }
  };

  const actualizar = async (id: string, cambios: Record<string, any>) => {
    setError("");
    setAviso("");
    setOcupado(true);
    try {
      const res = await fetch("/api/v1/agenda/equipo", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, ...cambios }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo actualizar al integrante.");
        return;
      }
      await cargar();
      onEquipoCambio?.();
    } catch {
      setError("Error de conexión al actualizar.");
    } finally {
      setOcupado(false);
    }
  };

  const eliminar = async (miembro: any) => {
    if (!window.confirm(`¿Quitar a ${miembro.nombre} del equipo de la agenda?`)) return;
    setError("");
    setAviso("");
    setOcupado(true);
    try {
      const res = await fetch(`/api/v1/agenda/equipo?id=${encodeURIComponent(miembro.id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.message || "No se pudo quitar al integrante.");
        return;
      }
      await cargar();
      onEquipoCambio?.();
    } catch {
      setError("Error de conexión al eliminar.");
    } finally {
      setOcupado(false);
    }
  };

  const puedeAdministrar = esTitular && permiso === "editar";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#DAA520]/30 bg-[#07182B]/80 p-5 backdrop-blur-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DAA520]/40 bg-[#DAA520]/15 text-[#F5E6C8]">
              <Users className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#F5E6C8]">
                Agenda compartida de la firma
              </h3>
              <p className="text-xs text-[#E4D2A4]/70">
                Socios, abogados, asistentes y dependientes judiciales con permisos de edición o solo lectura.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={cargar}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/75 hover:bg-white/10"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${cargando ? "animate-spin" : ""}`} /> Actualizar
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-3 py-2.5 text-sm text-red-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {aviso && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2.5 text-sm text-emerald-50">
            <Check className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{aviso}</span>
          </div>
        )}

        <div className="mt-4 grid gap-3 text-xs text-white/65 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <p className="mb-1 flex items-center gap-1.5 font-bold text-[#F5E6C8]">
              <Crown className="h-3.5 w-3.5 text-[#DAA520]" /> Vista unificada o filtrada
            </p>
            <p>
              El titular de la agenda ve todas las agendas que le comparten. Cada integrante con
              cuenta vinculada puede alternar entre la agenda de la firma y la suya propia en el
              selector superior del calendario.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <p className="mb-1 flex items-center gap-1.5 font-bold text-[#F5E6C8]">
              <Link2 className="h-3.5 w-3.5 text-[#DAA520]" /> Permisos
            </p>
            <p>
              <strong className="text-white/85">Editar</strong> permite crear, modificar, completar y
              delegar eventos, adjuntar archivos y registrar tiempo.{" "}
              <strong className="text-white/85">Leer</strong> solo permite consultar la agenda.
            </p>
          </div>
        </div>
      </div>

      {/* Formulario de invitación */}
      {puedeAdministrar && (
        <div className="rounded-2xl border border-white/10 bg-[#07182B]/80 p-5 backdrop-blur-xl">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#F5E6C8]">
            <UserPlus className="h-4 w-4 text-[#DAA520]" /> Agregar integrante al equipo
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <label className="block lg:col-span-1">
              <span className={labelBase}>Nombre *</span>
              <input
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Dra. Ana Pérez"
                className={inputBase}
              />
            </label>
            <label className="block lg:col-span-1">
              <span className={labelBase}>Correo de su cuenta</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ana@firma.com"
                className={inputBase}
              />
            </label>
            <label className="block">
              <span className={labelBase}>Rol</span>
              <select
                value={rol}
                onChange={(e) => setRol(e.target.value)}
                className={`${inputBase} bg-[#0d2238]`}
              >
                {Object.entries(ROLES_EQUIPO).map(([valor, etiqueta]) => (
                  <option key={valor} value={valor}>
                    {etiqueta}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={labelBase}>Permiso</span>
              <select
                value={permisoNuevo}
                onChange={(e) => setPermisoNuevo(e.target.value)}
                className={`${inputBase} bg-[#0d2238]`}
              >
                <option value="leer">Solo lectura</option>
                <option value="editar">Puede editar</option>
              </select>
            </label>
            <div className="flex items-end">
              <button
                type="button"
                onClick={invitar}
                disabled={ocupado}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold text-[#07182B] transition-all hover:scale-[1.02] disabled:opacity-50"
                style={{
                  background: "linear-gradient(180deg, #E4D2A4 0%, #DAA520 45%, #B8860B 100%)",
                  boxShadow: "0 4px 0 #8B6914",
                }}
              >
                <Plus className="h-4 w-4" /> Agregar
              </button>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-white/45">
            Si la persona aún no tiene cuenta en IAbogados, el acceso se activa automáticamente
            cuando se registre con el mismo correo. También puedes cargar miembros sin cuenta para
            asignarles tareas y registrar su responsable.
          </p>
        </div>
      )}

      {/* Listado */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#07182B]/80 backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <h3 className="text-sm font-bold text-[#F5E6C8]">Integrantes y permisos</h3>
          {!puedeAdministrar && (
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-white/55">
              {esTitular ? "Solo lectura" : "Administrado por el titular"}
            </span>
          )}
        </div>

        {cargando ? (
          <div className="space-y-2 p-5">
            <div className="h-10 animate-pulse rounded-xl bg-white/5" />
            <div className="h-10 animate-pulse rounded-xl bg-white/5" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="bg-white/[0.03] text-[10px] uppercase tracking-widest text-[#E4D2A4]/65">
                <tr>
                  <th className="px-5 py-2.5 font-bold">Integrante</th>
                  <th className="px-3 py-2.5 font-bold">Rol</th>
                  <th className="px-3 py-2.5 font-bold">Permiso</th>
                  <th className="px-3 py-2.5 font-bold">Estado</th>
                  <th className="px-5 py-2.5 text-right font-bold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {propietario && (
                  <tr className="bg-[#DAA520]/[0.05]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#DAA520]/25 text-[10px] font-bold text-[#F5E6C8]">
                          {propietario.nombre
                            .split(" ")
                            .map((p) => p[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                        <div>
                          <p className="font-semibold text-white/90">
                            {propietario.nombre}{" "}
                            <span className="ml-1 rounded bg-[#DAA520]/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#F5E6C8]">
                              Titular
                            </span>
                          </p>
                          <p className="text-[11px] text-white/45">{propietario.email || "—"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-white/70">Socio / Titular</td>
                    <td className="px-3 py-3">
                      <span className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                        Editar
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-1 text-emerald-300">
                        <UserCheck className="h-3.5 w-3.5" /> Activo
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right text-white/35">—</td>
                  </tr>
                )}

                {equipo.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-8 text-center text-white/45">
                      Aún no hay integrantes en la agenda compartida. Agrega a tu equipo para
                      delegar tareas y compartir el calendario.
                    </td>
                  </tr>
                )}

                {equipo.map((m) => {
                  const activo = Number(m.activo) === 1;
                  return (
                    <tr key={m.id} className={activo ? "" : "opacity-55"}>
                      <td className="px-5 py-3">
                        <p className="font-semibold text-white/90">{m.nombre}</p>
                        <p className="text-[11px] text-white/45">
                          {m.email || "Sin correo"}
                          {m.miembro_abogado_id ? (
                            <span className="ml-1.5 inline-flex items-center gap-1 text-emerald-300">
                              <Link2 className="h-3 w-3" /> Cuenta vinculada
                            </span>
                          ) : m.email ? (
                            <span className="ml-1.5 text-amber-300/80">Pendiente de registro</span>
                          ) : null}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        {puedeAdministrar ? (
                          <select
                            value={m.rol}
                            disabled={ocupado}
                            onChange={(e) => actualizar(m.id, { rol: e.target.value })}
                            className="rounded-lg border border-white/10 bg-[#0d2238] px-2 py-1.5 text-[11px] text-white outline-none"
                          >
                            {Object.entries(ROLES_EQUIPO).map(([valor, etiqueta]) => (
                              <option key={valor} value={valor}>
                                {etiqueta}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-white/70">{ROLES_EQUIPO[m.rol] || m.rol}</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {puedeAdministrar ? (
                          <select
                            value={m.permiso}
                            disabled={ocupado}
                            onChange={(e) => actualizar(m.id, { permiso: e.target.value })}
                            className="rounded-lg border border-white/10 bg-[#0d2238] px-2 py-1.5 text-[11px] text-white outline-none"
                          >
                            <option value="leer">Solo lectura</option>
                            <option value="editar">Puede editar</option>
                          </select>
                        ) : (
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
                              m.permiso === "editar"
                                ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                                : "border-white/15 bg-white/5 text-white/60"
                            }`}
                          >
                            {m.permiso === "editar" ? "Editar" : "Leer"}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {puedeAdministrar ? (
                          <button
                            type="button"
                            disabled={ocupado}
                            onClick={() => actualizar(m.id, { activo: !activo })}
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold transition-colors ${
                              activo
                                ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20"
                                : "border-white/15 bg-white/5 text-white/50 hover:bg-white/10"
                            }`}
                          >
                            {activo ? "Activo" : "Inactivo"}
                          </button>
                        ) : (
                          <span className={activo ? "text-emerald-300" : "text-white/40"}>
                            {activo ? "Activo" : "Inactivo"}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {puedeAdministrar && (
                          <button
                            type="button"
                            disabled={ocupado}
                            onClick={() => eliminar(m)}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-400/25 bg-red-500/10 px-2 py-1 text-[10px] font-bold text-red-200 hover:bg-red-500/20 disabled:opacity-50"
                          >
                            <Trash2 className="h-3 w-3" /> Quitar
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
