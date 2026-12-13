import { useEffect } from "react";

interface AtajosConfig {
  onGlosario?: () => void;
  onGuardar?: () => void;
  onNuevaFase?: () => void;
  onBuscar?: () => void;
  onIrDashboard?: () => void;
}

export function useAtajos(config: AtajosConfig) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K o Cmd+K → Abrir glosario
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        config.onGlosario?.();
      }

      // Ctrl+S o Cmd+S → Guardar
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        config.onGuardar?.();
      }

      // Ctrl+N o Cmd+N → Nueva fase
      if ((e.ctrlKey || e.metaKey) && e.key === "n") {
        e.preventDefault();
        config.onNuevaFase?.();
      }

      // Ctrl+F o Cmd+F → Buscar
      if ((e.ctrlKey || e.metaKey) && e.key === "f") {
        if (document.activeElement?.tagName === "TEXTAREA" || document.activeElement?.tagName === "INPUT") {
          return; // No interferir con búsqueda nativa en inputs
        }
        e.preventDefault();
        config.onBuscar?.();
      }

      // Escape → Cerrar modales (manejado por cada modal)
      if (e.key === "Escape") {
        // Los modales manejan esto internamente
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [config]);
}