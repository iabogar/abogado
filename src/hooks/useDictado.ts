"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface UseDictadoReturn {
  escuchando: boolean;
  textoInterino: string;
  error: string;
  iniciar: () => void;
  detener: () => void;
  soporteDisponible: boolean;
}

export function useDictado(onResultado: (texto: string) => void): UseDictadoReturn {
  const [escuchando, setEscuchando] = useState(false);
  const [textoInterino, setTextoInterino] = useState("");
  const [error, setError] = useState("");
  const recognitionRef = useRef<any>(null);
  const callbackRef = useRef(onResultado);
  const intentosRef = useRef(0);
  const deteniendoManualRef = useRef(false);

  // 🔑 Actualizar el callback SIN recrear la instancia
  useEffect(() => {
    callbackRef.current = onResultado;
  }, [onResultado]);

  const soporteDisponible =
    typeof window !== "undefined" &&
    ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  // 🔑 Crear la instancia UNA SOLA VEZ al montar
  useEffect(() => {
    if (!soporteDisponible) return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    const recognition = new SpeechRecognition();
    recognition.lang = "es-CO";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      let interino = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interino += transcript;
        }
      }
      if (final) {
        callbackRef.current(final.trim());
      }
      setTextoInterino(interino);
      intentosRef.current = 0; // Resetear intentos si hubo éxito
    };

    recognition.onerror = (event: any) => {
      // 🔑 Si el usuario detuvo manualmente, ignorar el error
      if (deteniendoManualRef.current) {
        deteniendoManualRef.current = false;
        return;
      }

      let mensajeError = "";
      let puedeReintentar = false;

      switch (event.error) {
        case "network":
          // 🔑 Reintentar automáticamente hasta 2 veces
          if (intentosRef.current < 2) {
            intentosRef.current++;
            console.log(`🔄 Reintentando dictado (intent ${intentosRef.current})...`);
            setTimeout(() => {
              try {
                recognition.start();
              } catch (e) {}
            }, 800);
            return;
          }
          mensajeError = "Sin conexión al servicio de dictado. Puedes digitar manualmente.";
          break;
        case "not-allowed":
          mensajeError = "Permiso de micrófono denegado. Habilítalo en el navegador.";
          break;
        case "service-not-allowed":
          mensajeError = "Servicio no disponible. Usa Chrome o Edge.";
          break;
        case "no-speech":
          // No es error real, solo silencio. Reintentar silenciosamente.
          if (intentosRef.current < 3) {
            intentosRef.current++;
            setTimeout(() => {
              try { recognition.start(); } catch (e) {}
            }, 500);
            return;
          }
          mensajeError = "No se detectó voz. Intenta hablar más cerca del micrófono.";
          break;
        case "audio-capture":
          mensajeError = "No se detectó micrófono. Conecta uno.";
          break;
        case "aborted":
          // El usuario lo abortó, no mostrar error
          return;
        default:
          mensajeError = `Error: ${event.error}`;
      }

      setError(mensajeError);
      setEscuchando(false);
      setTextoInterino("");
    };

    recognition.onend = () => {
      // 🔑 Si estaba escuchando y NO fue manual, reintentar (Google a veces corta solo)
      if (!deteniendoManualRef.current && intentosRef.current < 3) {
        intentosRef.current++;
        setTimeout(() => {
          try { recognition.start(); } catch (e) {}
        }, 400);
      } else {
        setEscuchando(false);
        setTextoInterino("");
        intentosRef.current = 0;
      }
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        deteniendoManualRef.current = true;
        recognition.stop();
      } catch (e) {}
    };
    // 🔑 IMPORTANTE: solo soporteDisponible en dependencias
  }, [soporteDisponible]);

  const iniciar = useCallback(() => {
    if (!recognitionRef.current) {
      setError("Dictado no disponible en este navegador");
      return;
    }
    setError("");
    intentosRef.current = 0;
    deteniendoManualRef.current = false;
    try {
      recognitionRef.current.start();
      setEscuchando(true);
    } catch (e) {
      // Ya estaba escuchando, ignorar
    }
  }, []);

  const detener = useCallback(() => {
    deteniendoManualRef.current = true;
    intentosRef.current = 0;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setEscuchando(false);
    setTextoInterino("");
  }, []);

  return { escuchando, textoInterino, error, iniciar, detener, soporteDisponible };
}