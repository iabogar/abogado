# IAbogados de escritorio (Windows)

La app de escritorio es la misma plataforma todo en uno de IAbogados, empaquetada con Electron para abrirse como un programa instalable en Windows x64, sin navegador.

## Cómo funciona

1. `npm run build` compila Next.js con `output: "standalone"` (ver `next.config.ts`).
2. `scripts/preparar-escritorio.mjs` copia el servidor standalone, los estáticos, `public/`, el lanzador y tu `.env.local` a `desktop-build/` (carpeta ignorada por git).
3. `electron/main.cjs` (proceso principal):
   - carga `.env.local` y lo pasa al servidor;
   - arranca el servidor standalone con el Node que trae Electron (`ELECTRON_RUN_AS_NODE=1`);
   - mientras arranca muestra una pantalla de carga con el **logo de IAbogados** (`electron/splash-logo.png`) sobre fondo azul oscuro;
   - espera a que responda en `http://127.0.0.1:47821` y abre la ventana;
   - permite el micrófono (dictado) solo dentro de la app y abre los enlaces externos (por ejemplo, el pago de Wompi) en el navegador del sistema;
   - el dictado por voz graba segmentos cortos y los transcribe con Groq Whisper en `POST /api/v1/ia/dictado` (necesita `GROQ_API_KEY`; el reconocimiento nativo del navegador no existe en Electron);
   - permite **zoom gradual** con `Ctrl` + rueda del ratón, `Ctrl + =`/`+`, `Ctrl + -` y `Ctrl + 0` (100 %), o desde el menú **Ver**; el nivel se guarda en `%APPDATA%\IAbogados\preferencias.json`;
   - muestra un diálogo nativo al guardar PDF/Word exportados.
4. `electron-builder` genera el instalador NSIS en `dist-escritorio/`.

El puerto local es fijo (**47821**) a propósito: la sesión se guarda en `localStorage` y eso depende del origen (`http://127.0.0.1:47821`). Si otro programa ocupa ese puerto, la app usa el siguiente libre (y pedirá iniciar sesión de nuevo esa vez). Se puede forzar otro puerto con la variable de entorno `IABOGADOS_PORT`.

`electron/server-launcher.cjs` vigila que el proceso de Electron siga vivo: si la app se cierra de golpe, el servidor local también termina y no deja el puerto ocupado.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run desktop:prepare` | Compila Next.js y prepara `desktop-build/` |
| `npm run desktop:prepare -- --sin-build` | Igual, pero reutiliza el build existente |
| `npm run desktop:start` | Prepara (sin recompilar) y abre la ventana de Electron |
| `npm run desktop:build` | Compila y genera el instalador `dist-escritorio/IAbogados-Setup-<versión>.exe` |
| `npm run desktop:build:rapido` | Genera el instalador reutilizando el último build de Next.js |

Antes de `desktop:start` o `desktop:build:rapido` tiene que existir un build previo (`npm run desktop:prepare` o `npm run desktop:build`).

## Dónde queda todo en el PC instalado

| Qué | Ruta |
|---|---|
| Programa | `%LOCALAPPDATA%\Programs\IAbogados` (instalación por usuario, sin administrador) |
| Configuración de solo lectura incluida en el instalador | `resources\env\.env.local` |
| Configuración del usuario (tiene prioridad) | `%APPDATA%\IAbogados\.env.local` |
| Registro del servidor local | `%APPDATA%\IAbogados\logs\servidor.log` |
| Nivel de zoom guardado | `%APPDATA%\IAbogados\preferencias.json` |
| Datos de sesión y caché de la ventana | `%APPDATA%\IAbogados` |

La app se puede abrir desde el acceso directo del escritorio, el menú Inicio o el instalador.

## Configuración

El instalador incluye el `.env.local` que tenías al compilarlo, así que funciona directamente en tu PC. **No compartas el instalador**: contiene tus claves (`TURSO_AUTH_TOKEN`, `ANTHROPIC_API_KEY`, `JWT_SECRET`, etc.).

Para cambiar de base de datos o rotar claves en un PC ya instalado, crea `%APPDATA%\IAbogados\.env.local` con las variables nuevas (mismo formato que `.env.example`). Menú **Archivo → Abrir carpeta de configuración** abre esa carpeta.

Variables mínimas para que la app arranque: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `JWT_SECRET`. El resto de funciones (IA, pagos, monitoreo, dictado por voz, correo) requieren sus propias claves. Para el dictado por voz en la app de escritorio se necesita `GROQ_API_KEY` (Groq Whisper; se crea en https://console.groq.com).

## Limitaciones conocidas

- **Requiere internet.** La base de datos (Turso), la IA (Anthropic), el monitoreo judicial (Croma) y los pagos (Wompi) son servicios en la nube. La app de escritorio no es una versión offline.
- **Pagos con Wompi:** el checkout se abre en el navegador del sistema y, al terminar, Wompi redirige a la URL configurada en `NEXT_PUBLIC_APP_URL` (la web desplegada, no la ventana de escritorio). El plan se activa por el webhook en el servidor, así que se refleja al recargar la app.
- **Actualizaciones:** no hay autoactualización. Para publicar cambios vuelve a ejecutar `npm run desktop:build` e instala el nuevo `.exe` encima (se conserva la configuración del usuario).
- **Firma de código:** el instalador no está firmado; SmartScreen muestra una advertencia la primera vez.
- **Otros sistemas:** la configuración de `electron-builder` solo genera instalador para Windows x64.

## Prueba rápida sin abrir la ventana

La app admite variables de entorno para pruebas automáticas:

```powershell
$env:IABOGADOS_SMOKE = "1"
$env:IABOGADOS_SCREENSHOT = "C:\ruta\captura.png"
$env:IABOGADOS_PORT = "47862"
& ".\dist-escritorio\win-unpacked\IAbogados.exe"
```

Con `IABOGADOS_SMOKE=1` la app espera a que cargue la ventana, guarda una captura (si se indica la ruta) y se cierra sola. `IABOGADOS_DEVTOOLS=1` agrega «Herramientas de desarrollo» al menú Ver.

## Solución de problemas

- **«No se encontró un archivo .env.local…»**: crea `%APPDATA%\IAbogados\.env.local` o reinstala el instalador generado con tu `.env.local`.
- **«El servidor local se detuvo inesperadamente»**: revisa `%APPDATA%\IAbogados\logs\servidor.log`. La causa más común es que el instalador se generó sin `.env.local` en la carpeta del proyecto.
- **La app pide iniciar sesión en cada apertura**: probablemente el puerto 47821 está ocupado por otro programa y la app está usando otro. Cierra lo que lo ocupe o reinicia el PC.
- **Pantalla en blanco**: cierra la app y ábrela de nuevo; si persiste, envía el archivo `servidor.log`.
- **El dictado no inicia**: revisa en la configuración de Windows que el micrófono esté permitido para aplicaciones de escritorio y que `GROQ_API_KEY` esté en `.env.local`. Si el micrófono está ocupado por otro programa, ciérralo e intenta de nuevo.
- **La página no se ve completa**: usa `Ctrl + -` (o `Ctrl` + rueda del ratón hacia abajo) para alejar en pasos de 10 %; el nivel queda guardado para las próximas aperturas. `Ctrl + 0` vuelve al 100 %.
