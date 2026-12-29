// Caché cifrada de la Agenda para consulta sin conexión.
// La clave se deriva del token de sesión con PBKDF2-SHA256 y los datos se
// cifran con AES-GCM antes de guardarse en localStorage.

const CLAVE_CACHE = "iabogar_agenda_cache_v1";
const CLAVE_SAL = "iabogar_agenda_sal_v1";
const ITERACIONES = 120000;

export interface CacheAgenda {
  actualizado_en: string;
  eventos: any[];
  config: any | null;
  firmas: any[];
  equipo: any[];
  expedientes: any[];
  usuario?: { id: string; nombre: string; email?: string } | null;
  firmaSeleccionada?: string;
}

function aBase64(bytes: Uint8Array): string {
  let binario = "";
  for (let i = 0; i < bytes.length; i++) binario += String.fromCharCode(bytes[i]);
  return btoa(binario);
}

function desdeBase64(texto: string): Uint8Array {
  const binario = atob(texto);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

function cryptoDisponible(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.crypto !== "undefined" &&
    Boolean(window.crypto.subtle)
  );
}

async function derivarClave(token: string, sal: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const material = await window.crypto.subtle.importKey(
    "raw",
    encoder.encode(token),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: sal as unknown as BufferSource,
      iterations: ITERACIONES,
      hash: "SHA-256",
    },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

function obtenerSal(): Uint8Array {
  const guardada = localStorage.getItem(CLAVE_SAL);
  if (guardada) return desdeBase64(guardada);
  const sal = window.crypto.getRandomValues(new Uint8Array(16));
  localStorage.setItem(CLAVE_SAL, aBase64(sal));
  return sal;
}

export async function guardarCacheCifrada(token: string, data: CacheAgenda): Promise<boolean> {
  if (!cryptoDisponible() || !token) return false;
  try {
    const sal = obtenerSal();
    const clave = await derivarClave(token, sal);
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const plano = new TextEncoder().encode(JSON.stringify(data));
    const cifrado = await window.crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv as unknown as BufferSource },
      clave,
      plano as unknown as BufferSource
    );
    localStorage.setItem(
      CLAVE_CACHE,
      JSON.stringify({
        v: 1,
        iv: aBase64(iv),
        datos: aBase64(new Uint8Array(cifrado)),
        actualizado_en: data.actualizado_en,
      })
    );
    return true;
  } catch (error) {
    console.warn("No se pudo guardar la caché cifrada de la agenda:", error);
    return false;
  }
}

export async function leerCacheCifrada(token: string): Promise<CacheAgenda | null> {
  if (!cryptoDisponible() || !token) return null;
  try {
    const crudo = localStorage.getItem(CLAVE_CACHE);
    const sal = localStorage.getItem(CLAVE_SAL);
    if (!crudo || !sal) return null;
    const sobre = JSON.parse(crudo);
    if (!sobre?.iv || !sobre?.datos) return null;
    const clave = await derivarClave(token, desdeBase64(sal));
    const descifrado = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: desdeBase64(sobre.iv) as unknown as BufferSource },
      clave,
      desdeBase64(sobre.datos) as unknown as BufferSource
    );
    const texto = new TextDecoder().decode(descifrado);
    return JSON.parse(texto) as CacheAgenda;
  } catch {
    return null;
  }
}

export function infoCacheCifrada(): { existe: boolean; actualizado_en: string } {
  try {
    const crudo = localStorage.getItem(CLAVE_CACHE);
    if (!crudo) return { existe: false, actualizado_en: "" };
    const sobre = JSON.parse(crudo);
    return { existe: true, actualizado_en: String(sobre?.actualizado_en || "") };
  } catch {
    return { existe: false, actualizado_en: "" };
  }
}

export function borrarCacheCifrada(): void {
  try {
    localStorage.removeItem(CLAVE_CACHE);
    localStorage.removeItem(CLAVE_SAL);
  } catch {
    // sin almacenamiento disponible
  }
}
