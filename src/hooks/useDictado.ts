"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface UseDictadoReturn {
  escuchando: boolean;
  transcribiendo: boolean;
  textoInterino: string;
  error: string;
  iniciar: () => void;
  /** `descartar` ignora las transcripciones pendientes (p. ej. al enviar y limpiar el campo). */
  detener: (descartar?: boolean) => void;
  soporteDisponible: boolean;
}

type Motor = "navegador" | "servidor";

/**
 * Duración máxima de cada segmento grabado antes de enviarlo a transcribir.
 * Además, al detectar una pausa de voz (~0.9 s) se cierra el segmento para que
 * el texto aparezca mientras se sigue dictando. Los silencios sin voz no se
 * envían al servidor, para no agotar el límite diario de Groq.
 */
const SEGMENTO_MS = 6000;
/** Silencio continuo tras hablar que cierra el segmento y muestra el texto. */
const SILENCIO_FIN_MS = 900;
const INTERVALO_VOZ_MS = 100;
/** Nivel RMS mínimo (0-1) para considerar que hay voz en el micrófono. */
const UMBRAL_VOZ_RMS = 0.008;
/** Los segmentos demasiado pequeños (silencios) no se envían. */
const TAMANO_MINIMO_BYTES = 800;

function esEscritorioElectron(): boolean {
  return typeof navigator !== "undefined" && /Electron/i.test(navigator.userAgent || "");
}

function soportaDictadoNavegador(): boolean {
  if (typeof window === "undefined" || esEscritorioElectron()) return false;
  const w = window as any;
  return typeof (w.SpeechRecognition || w.webkitSpeechRecognition) === "function";
}

function soportaGrabacion(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  return (
    typeof navigator.mediaDevices?.getUserMedia === "function" &&
    typeof window.MediaRecorder !== "undefined"
  );
}

function tipoGrabacionDisponible(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidatos = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
  for (const tipo of candidatos) {
    if (MediaRecorder.isTypeSupported(tipo)) return tipo;
  }
  return "";
}

function mensajeErrorMicrofono(error: any): string {
  const nombre = String(error?.name || "");
  if (nombre === "NotAllowedError" || nombre === "SecurityError") {
    return "Permiso de micrófono denegado. Actívalo en los ajustes de Windows o del navegador e intenta de nuevo.";
  }
  if (nombre === "NotFoundError" || nombre === "OverconstrainedError") {
    return "No se detectó un micrófono. Conecta uno e intenta de nuevo.";
  }
  if (nombre === "NotReadableError" || nombre === "AbortError") {
    return "El micrófono está ocupado por otra aplicación o no se pudo iniciar.";
  }
  return "No se pudo iniciar el dictado por voz. Puedes escribir manualmente.";
}

function mensajeErrorNavegador(codigo: string): string {
  switch (codigo) {
    case "not-allowed":
      return "Permiso de micrófono denegado. Actívalo en los ajustes del navegador o de Windows e intenta de nuevo.";
    case "audio-capture":
      return "No se detectó un micrófono. Conecta uno e intenta de nuevo.";
    case "network":
      return "Sin conexión al servicio de dictado del navegador. Puedes escribir manualmente.";
    case "service-not-allowed":
      return "El servicio de dictado no está disponible. Intenta desde Chrome o Edge.";
    case "language-not-supported":
      return "El idioma español no está disponible para el dictado en este navegador.";
    default:
      return "No se pudo dictar por voz. Intenta de nuevo o escribe manualmente.";
  }
}

/**
 * Dictado por voz reutilizable.
 *
 * - En el navegador (Chrome / Edge) usa el reconocimiento de voz nativo.
 * - En la app de escritorio (Electron) o si el navegador no lo soporta, graba
 *   segmentos con MediaRecorder y los transcribe en /api/v1/ia/dictado.
 * - Si el reconocimiento del navegador falla por red o servicio, pasa
 *   automáticamente a la grabación con transcripción en el servidor.
 */
export function useDictado(onResultado: (texto: string) => void): UseDictadoReturn {
  const [escuchando, setEscuchando] = useState(false);
  const [transcribiendo, setTranscribiendo] = useState(false);
  const [textoInterino, setTextoInterino] = useState("");
  const [error, setError] = useState("");
  const [soporteDisponible, setSoporteDisponible] = useState(false);

  const callbackRef = useRef(onResultado);
  const montadoRef = useRef(true);
  const deseaRef = useRef(false);
  const modoRef = useRef<Motor | null>(null);
  const generacionRef = useRef(0);
  const recognitionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const grabadorRef = useRef<MediaRecorder | null>(null);
  const temporizadorRef = useRef<number | null>(null);
  const analizadorVozRef = useRef<{
    ctx: AudioContext;
    fuente: MediaStreamAudioSourceNode;
    analizador: AnalyserNode;
    datos: Float32Array;
  } | null>(null);
  const vigilanciaVozRef = useRef<number | null>(null);
  const vigilanciaActivaRef = useRef(false);
  const vozDetectadaRef = useRef(false);
  const silencioMsRef = useRef(0);
  const colaRef = useRef<Promise<void>>(Promise.resolve());
  const pendientesRef = useRef(0);
  const iniciarImplRef = useRef<() => void>(() => {});
  const detenerImplRef = useRef<(descartar?: boolean) => void>(() => {});

  useEffect(() => {
    callbackRef.current = onResultado;
  }, [onResultado]);

  // ------------------------------------------------------------------
  // Implementación (se recrea en cada render, pero solo usa refs y setters)
  // ------------------------------------------------------------------

  function limpiarTemporizador() {
    if (temporizadorRef.current !== null) {
      window.clearTimeout(temporizadorRef.current);
      temporizadorRef.current = null;
    }
  }

  function detenerVigilanciaVoz() {
    if (vigilanciaVozRef.current !== null) {
      window.clearInterval(vigilanciaVozRef.current);
      vigilanciaVozRef.current = null;
    }
    const analizador = analizadorVozRef.current;
    analizadorVozRef.current = null;
    vigilanciaActivaRef.current = false;
    if (analizador) {
      try {
        analizador.fuente.disconnect();
      } catch {
        /* ignorar */
      }
      try {
        void analizador.ctx.close();
      } catch {
        /* ignorar */
      }
    }
  }

  /**
   * Mide el volumen del micrófono para dos cosas:
   *  - cerrar el segmento en cuanto el usuario hace una pausa, para que el
   *    texto aparezca durante el dictado y no solo al detener el micrófono;
   *  - no enviar segmentos de puro silencio (ahorra el cupo diario de Groq).
   */
  function iniciarVigilanciaVoz(stream: MediaStream) {
    detenerVigilanciaVoz();
    try {
      const ctx = new AudioContext();
      const fuente = ctx.createMediaStreamSource(stream);
      const analizador = ctx.createAnalyser();
      analizador.fftSize = 1024;
      fuente.connect(analizador);
      const datos = new Float32Array(analizador.fftSize);
      analizadorVozRef.current = { ctx, fuente, analizador, datos };
      vigilanciaActivaRef.current = true;
      vozDetectadaRef.current = false;
      silencioMsRef.current = 0;
      void ctx.resume?.().catch(() => {});
      vigilanciaVozRef.current = window.setInterval(() => {
        let rms = 0;
        try {
          analizador.getFloatTimeDomainData(datos);
          let suma = 0;
          for (let i = 0; i < datos.length; i++) {
            suma += datos[i] * datos[i];
          }
          rms = Math.sqrt(suma / datos.length);
        } catch {
          return;
        }
        if (rms >= UMBRAL_VOZ_RMS) {
          vozDetectadaRef.current = true;
          silencioMsRef.current = 0;
          return;
        }
        if (!vozDetectadaRef.current) return;
        silencioMsRef.current += INTERVALO_VOZ_MS;
        if (silencioMsRef.current >= SILENCIO_FIN_MS) {
          silencioMsRef.current = 0;
          const grabador = grabadorRef.current;
          if (grabador && grabador.state === "recording") {
            try {
              grabador.stop();
            } catch {
              /* ignorar */
            }
          }
        }
      }, INTERVALO_VOZ_MS);
    } catch {
      // Sin análisis de voz disponible se envía el segmento completo.
      detenerVigilanciaVoz();
    }
  }

  function liberarMicrofono() {
    limpiarTemporizador();
    detenerVigilanciaVoz();
    const grabador = grabadorRef.current;
    grabadorRef.current = null;
    if (grabador && grabador.state !== "inactive") {
      grabador.onstop = null;
      grabador.ondataavailable = null;
      try {
        grabador.stop();
      } catch {
        /* ignorar */
      }
    }
    const stream = streamRef.current;
    streamRef.current = null;
    stream?.getTracks().forEach((pista) => {
      try {
        pista.stop();
      } catch {
        /* ignorar */
      }
    });
  }

  function descartarReconocimiento() {
    const reconocimiento = recognitionRef.current;
    recognitionRef.current = null;
    if (!reconocimiento) return;
    reconocimiento.onend = null;
    reconocimiento.onerror = null;
    reconocimiento.onresult = null;
    try {
      reconocimiento.abort?.();
    } catch {
      try {
        reconocimiento.stop?.();
      } catch {
        /* ignorar */
      }
    }
  }

  function encolarTranscripcion(blob: Blob, generacion: number) {
    pendientesRef.current += 1;
    if (montadoRef.current) setTranscribiendo(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("iabogar_token") : null;
    colaRef.current = colaRef.current.then(async () => {
      try {
        const formulario = new FormData();
        formulario.append("audio", blob, "dictado.webm");
        const res = await fetch("/api/v1/ia/dictado", {
          method: "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          body: formulario,
        });
        let data: any = {};
        try {
          data = await res.json();
        } catch {
          data = {};
        }
        if (generacion !== generacionRef.current || !montadoRef.current) return;
        if (!res.ok) {
          setError(
            typeof data?.message === "string" && data.message
              ? data.message
              : "No se pudo transcribir el dictado por voz. Puedes escribir manualmente."
          );
          return;
        }
        const texto = String(data?.texto || "").trim();
        if (texto) callbackRef.current(texto);
      } catch {
        if (generacion === generacionRef.current && montadoRef.current) {
          setError(
            "Sin conexión para transcribir el dictado. Revisa tu internet e intenta de nuevo."
          );
        }
      } finally {
        pendientesRef.current = Math.max(0, pendientesRef.current - 1);
        if (pendientesRef.current === 0 && montadoRef.current) setTranscribiendo(false);
      }
    });
  }

  function grabarSegmento(stream: MediaStream, generacion: number) {
    if (!deseaRef.current || streamRef.current !== stream) return;
    vozDetectadaRef.current = false;
    silencioMsRef.current = 0;
    const tipo = tipoGrabacionDisponible();
    let grabador: MediaRecorder;
    try {
      grabador = tipo ? new MediaRecorder(stream, { mimeType: tipo }) : new MediaRecorder(stream);
    } catch {
      deseaRef.current = false;
      if (montadoRef.current) {
        setEscuchando(false);
        setError("No se pudo iniciar la grabación de voz en este dispositivo.");
      }
      liberarMicrofono();
      return;
    }

    grabadorRef.current = grabador;
    const partes: Blob[] = [];

    grabador.ondataavailable = (evento: BlobEvent) => {
      if (evento.data && evento.data.size > 0) partes.push(evento.data);
    };

    grabador.onerror = () => {
      if (generacion !== generacionRef.current) return;
      deseaRef.current = false;
      if (montadoRef.current) {
        setEscuchando(false);
        setError("La grabación de voz se interrumpió. Intenta dictar de nuevo.");
      }
      if (grabadorRef.current === grabador) grabadorRef.current = null;
      liberarMicrofono();
    };

    grabador.onstop = () => {
      limpiarTemporizador();
      if (grabadorRef.current === grabador) grabadorRef.current = null;
      const tipoFinal = grabador.mimeType || "audio/webm";
      const blob = new Blob(partes, { type: tipoFinal });
      const conVoz = !vigilanciaActivaRef.current || vozDetectadaRef.current;
      if (
        conVoz &&
        blob.size >= TAMANO_MINIMO_BYTES &&
        generacion === generacionRef.current
      ) {
        encolarTranscripcion(blob, generacion);
      }
      if (deseaRef.current && generacion === generacionRef.current && streamRef.current === stream) {
        grabarSegmento(stream, generacion);
      } else {
        detenerVigilanciaVoz();
        if (streamRef.current === stream) streamRef.current = null;
        stream.getTracks().forEach((pista) => {
          try {
            pista.stop();
          } catch {
            /* ignorar */
          }
        });
      }
    };

    try {
      grabador.start();
    } catch {
      deseaRef.current = false;
      if (montadoRef.current) {
        setEscuchando(false);
        setError("No se pudo iniciar la grabación de voz en este dispositivo.");
      }
      liberarMicrofono();
      return;
    }

    temporizadorRef.current = window.setTimeout(() => {
      if (grabador.state !== "inactive") {
        try {
          grabador.stop();
        } catch {
          /* ignorar */
        }
      }
    }, SEGMENTO_MS);
  }

  async function iniciarGrabacion() {
    if (!soportaGrabacion()) {
      deseaRef.current = false;
      if (montadoRef.current) {
        setEscuchando(false);
        setError("El dictado por voz no está disponible en este dispositivo. Puedes escribir manualmente.");
      }
      return;
    }
    modoRef.current = "servidor";
    const generacion = generacionRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      if (!deseaRef.current || !montadoRef.current || generacion !== generacionRef.current) {
        stream.getTracks().forEach((pista) => pista.stop());
        return;
      }
      streamRef.current = stream;
      setEscuchando(true);
      iniciarVigilanciaVoz(stream);
      grabarSegmento(stream, generacion);
    } catch (err) {
      if (!montadoRef.current) return;
      deseaRef.current = false;
      setEscuchando(false);
      if (generacion === generacionRef.current) setError(mensajeErrorMicrofono(err));
    }
  }

  function iniciarNavegador() {
    const w = window as any;
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (typeof Ctor !== "function") {
      void iniciarGrabacion();
      return;
    }
    const generacion = generacionRef.current;
    const reconocimiento = new Ctor();
    reconocimiento.lang = "es-CO";
    reconocimiento.continuous = true;
    reconocimiento.interimResults = true;
    reconocimiento.maxAlternatives = 1;

    reconocimiento.onresult = (evento: any) => {
      if (generacion !== generacionRef.current || !montadoRef.current) return;
      let interino = "";
      let finalizado = "";
      for (let i = evento.resultIndex || 0; i < evento.results.length; i++) {
        const resultado = evento.results[i];
        const texto = String(resultado?.[0]?.transcript || "");
        if (resultado.isFinal) finalizado += texto;
        else interino += texto;
      }
      if (finalizado.trim()) callbackRef.current(finalizado.trim());
      setTextoInterino(interino);
    };

    reconocimiento.onerror = (evento: any) => {
      if (generacion !== generacionRef.current) return;
      const codigo = String(evento?.error || "");
      // Silencio o interrupción normal: se reintenta en onend si el usuario sigue dictando.
      if (codigo === "no-speech" || codigo === "aborted") return;

      // Si el servicio del navegador falla (p. ej. sin red o no disponible),
      // se pasa al dictado por grabación + transcripción en el servidor.
      const puedeCambiarAServidor =
        (codigo === "network" || codigo === "service-not-allowed" || codigo === "language-not-supported") &&
        soportaGrabacion();
      if (puedeCambiarAServidor) {
        if (recognitionRef.current === reconocimiento) recognitionRef.current = null;
        reconocimiento.onend = null;
        reconocimiento.onerror = null;
        reconocimiento.onresult = null;
        try {
          reconocimiento.abort?.();
        } catch {
          /* ignorar */
        }
        setTextoInterino("");
        setError("");
        modoRef.current = "servidor";
        void iniciarGrabacion();
        return;
      }

      deseaRef.current = false;
      if (recognitionRef.current === reconocimiento) recognitionRef.current = null;
      if (montadoRef.current) {
        setEscuchando(false);
        setTextoInterino("");
        setError(mensajeErrorNavegador(codigo));
      }
    };

    reconocimiento.onend = () => {
      if (generacion !== generacionRef.current) return;
      if (deseaRef.current && modoRef.current === "navegador") {
        // El reconocimiento continuo del navegador se corta solo tras pausas:
        // se crea uno nuevo mientras el usuario siga dictando.
        try {
          iniciarNavegador();
        } catch {
          deseaRef.current = false;
          if (montadoRef.current) {
            setEscuchando(false);
            setError("No se pudo continuar el dictado por voz. Intenta de nuevo.");
          }
        }
      } else if (modoRef.current === "navegador" && recognitionRef.current === reconocimiento) {
        recognitionRef.current = null;
        if (montadoRef.current) setEscuchando(false);
      }
    };

    recognitionRef.current = reconocimiento;
    try {
      reconocimiento.start();
    } catch {
      recognitionRef.current = null;
      deseaRef.current = false;
      if (montadoRef.current) {
        setEscuchando(false);
        setError("No se pudo iniciar el dictado por voz. Intenta de nuevo.");
      }
    }
  }

  function iniciar() {
    if (deseaRef.current) return;
    setError("");
    setTextoInterino("");
    deseaRef.current = true;
    generacionRef.current += 1;
    if (soportaDictadoNavegador()) {
      modoRef.current = "navegador";
      setEscuchando(true);
      iniciarNavegador();
    } else {
      modoRef.current = "servidor";
      setEscuchando(true);
      void iniciarGrabacion();
    }
  }

  function detener(descartar = false) {
    deseaRef.current = false;
    if (descartar) generacionRef.current += 1;
    modoRef.current = null;
    if (montadoRef.current) {
      setEscuchando(false);
      setTextoInterino("");
    }
    descartarReconocimiento();
    const grabador = grabadorRef.current;
    if (grabador && grabador.state !== "inactive") {
      // Al detener, el segmento final se transcribe y se entrega (salvo descartar).
      try {
        grabador.stop();
      } catch {
        liberarMicrofono();
        return;
      }
      const stream = streamRef.current;
      window.setTimeout(() => {
        if (stream && streamRef.current === stream) {
          liberarMicrofono();
        }
      }, 1800);
    } else {
      liberarMicrofono();
    }
  }

  // Mantener las versiones estables apuntando a la implementación más reciente.
  useEffect(() => {
    iniciarImplRef.current = iniciar;
    detenerImplRef.current = detener;
  });

  const iniciarEstable = useCallback(() => iniciarImplRef.current(), []);
  const detenerEstable = useCallback(
    (descartar?: boolean) => detenerImplRef.current(descartar),
    []
  );

  useEffect(() => {
    montadoRef.current = true;
    let activo = true;
    Promise.resolve().then(() => {
      if (activo) setSoporteDisponible(soportaDictadoNavegador() || soportaGrabacion());
    });
    return () => {
      activo = false;
      montadoRef.current = false;
      deseaRef.current = false;
      generacionRef.current += 1;
      detenerImplRef.current(true);
    };
  }, []);

  return {
    escuchando,
    transcribiendo,
    textoInterino,
    error,
    iniciar: iniciarEstable,
    detener: detenerEstable,
    soporteDisponible,
  };
}
