# IAbogados de escritorio (Windows)

La app de escritorio es un cliente nativo de la plataforma publicada: abre **https://abogado-eight.vercel.app** en una ventana de Electron, sin navegador, con el mismo comportamiento que la app de Android. **No incluye `.env.local` ni claves**: la base de datos (Turso), la IA (Anthropic), los pagos (Wompi), el dictado (Groq) y el monitoreo siguen en el servidor de Vercel.

## Cómo funciona

1. `electron/main.cjs` (proceso principal):
   - configura la sesión: solo permite micrófono (dictado) y escritura al portapapeles, y abre un diálogo nativo al guardar PDF/Word exportados;
   - muestra una pantalla de carga con el **logo de IAbogados** (`electron/splash-logo.png`) sobre fondo azul oscuro;
   - abre `https://abogado-eight.vercel.app` en una ventana nativa y la muestra cuando está lista;
   - abre los enlaces externos (por ejemplo, el checkout de Wompi) en el navegador del sistema;
   - permite **zoom gradual** con `Ctrl` + rueda del ratón, `Ctrl + =`/`+`, `Ctrl + -` y `Ctrl + 0` (100 %), o desde el menú **Ver**; el nivel se guarda en `%APPDATA%\IAbogados\preferencias.json`;
   - si no hay conexión o la web no responde, muestra una pantalla **«Sin conexión con IAbogados»** con un botón **Reintentar**.
2. `electron-builder` empaqueta solo `electron/main.cjs`, los iconos, el logo y `package.json` en un asar (sin `node_modules` ni servidor Next.js) y genera el instalador NSIS en `dist-escritorio/`.

La sesión del usuario vive en las cookies/`localStorage` de `https://abogado-eight.vercel.app` dentro de `%APPDATA%\IAbogados`, con un origen fijo, así que se conserva entre aperturas. (Los usuarios que venían de versiones anteriores con servidor local tendrán que iniciar sesión una vez más, porque cambió el origen.)

La URL se puede cambiar para pruebas con la variable de entorno `IABOGADOS_URL` (por defecto `https://abogado-eight.vercel.app`).

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run desktop:start` | Abre la ventana de Electron contra la web publicada (sin compilar nada) |
| `npm run desktop:build` | Genera el instalador `dist-escritorio/IAbogados-Setup-<versión>.exe` |

## Dónde queda todo en el PC instalado

| Qué | Ruta |
|---|---|
| Programa | `%LOCALAPPDATA%\Programs\IAbogados` (instalación por usuario, sin administrador) |
| Recursos de la app | `resources\app.asar` (código de Electron e iconos; sin claves) |
| Sesión, caché y preferencias | `%APPDATA%\IAbogados` (`preferencias.json`, cookies, `Local Storage`) |
| Registro de la app | `%APPDATA%\IAbogados\logs\escritorio.log` |

No hay archivo de configuración ni secretos en el PC. La app se puede abrir desde el acceso directo del escritorio, el menú Inicio o el instalador.

## Configuración y seguridad

- Las claves (`TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `ANTHROPIC_API_KEY`, `JWT_SECRET`, `AUTH_SECRET`, Wompi, Groq, Croma, Gmail, etc.) se configuran **solo en Vercel** (Project Settings → Environment Variables). La app de escritorio no las lee ni las guarda.
- El instalador se puede compartir sin riesgo de filtrar claves o acceso a la base de datos.
- **Instaladores 0.4.8 y anteriores:** sí empaquetaban tu `.env.local` dentro de `resources\env\.env.local`. No deben compartirse; si ya se distribuyeron, hay que rotar las claves expuestas (`TURSO_AUTH_TOKEN`, `ANTHROPIC_API_KEY`, `JWT_SECRET`, `AUTH_SECRET`, Wompi, Groq, Croma, Gmail).
- **Menú Archivo:** «Abrir IAbogados en el navegador» y «Abrir carpeta de datos». **Ayuda:** «Abrir carpeta de registros» y «Acerca de IAbogados».

## Limitaciones conocidas

- **Requiere internet.** La base de datos (Turso), la IA (Anthropic), el monitoreo judicial (Croma), los pagos (Wompi) y la propia web son servicios en la nube. Sin conexión solo aparece la pantalla de reintento.
- **Pagos con Wompi:** el checkout se abre en el navegador del sistema y, al terminar, Wompi redirige a la URL configurada en `NEXT_PUBLIC_APP_URL` (la web desplegada). El plan se activa por el webhook en el servidor, así que se refleja al recargar la app.
- **Actualizaciones:** no hay autoactualización. Para publicar cambios vuelve a ejecutar `npm run desktop:build` e instala el nuevo `.exe` encima (se conservan sesión y preferencias).
- **Firma de código:** el instalador no está firmado; SmartScreen muestra una advertencia la primera vez.
- **Otros sistemas:** la configuración de `electron-builder` solo genera instalador para Windows x64.

## Prueba rápida sin abrir la ventana

La app admite variables de entorno para pruebas automáticas:

```powershell
$env:IABOGADOS_SMOKE = "1"
$env:IABOGADOS_SCREENSHOT = "C:\ruta\captura.png"
& ".\dist-escritorio\win-unpacked\IAbogados.exe"
```

Con `IABOGADOS_SMOKE=1` la app espera a que cargue la ventana, imprime `SMOKE_OK {url, title, screenshot}`, guarda una captura si se indica la ruta y se cierra sola. `IABOGADOS_DEVTOOLS=1` agrega «Herramientas de desarrollo» al menú Ver. `IABOGADOS_URL` permite probar contra otra URL (por ejemplo, un preview de Vercel).

## Solución de problemas

- **«Sin conexión con IAbogados»:** revisa internet y pulsa **Reintentar**; también puedes abrir la plataforma en el navegador desde **Archivo → Abrir IAbogados en el navegador**.
- **La app pide iniciar sesión en cada apertura:** revisa que otro programa no esté borrando `%APPDATA%\IAbogados`; la sesión depende de las cookies de `https://abogado-eight.vercel.app` guardadas en esa carpeta.
- **Pantalla en blanco o error al cargar:** revisa `%APPDATA%\IAbogados\logs\escritorio.log`; puedes recargar con **Ver → Recargar** (o `Ctrl + R`).
- **El dictado no inicia:** revisa en la configuración de Windows que el micrófono esté permitido para aplicaciones de escritorio. El dictado usa el reconocimiento del navegador y, si falla, el servicio de Groq configurado en Vercel.
- **La página no se ve completa:** usa `Ctrl + -` (o `Ctrl` + rueda del ratón hacia abajo) para alejar en pasos de 10 %; el nivel queda guardado para las próximas aperturas. `Ctrl + 0` vuelve al 100 %.
- **Dictado por voz en escritorio:** graba con el micrófono y transcribe con Groq Whisper en `/api/v1/ia/dictado` (requiere `GROQ_API_KEY` en Vercel). El texto se agrega mientras hablas: al detectar una pausa (~1 s) o cada 6 s como máximo; los silencios sin voz no se envían. Un dictado normal consume una sola solicitud; si se agota el cupo diario de `whisper-large-v3-turbo` se usa automáticamente `whisper-large-v3` como respaldo.
- **No se ve la barra de menús:** pulsa `Alt` para mostrarla temporalmente.
- **El dictado dice «El dictado por voz no está configurado en este servidor»:** falta `GROQ_API_KEY` en las variables de entorno de Vercel. Agrega la misma clave de tu `.env.local` (producción) y haz **Redeploy**; no hace falta reinstalar la app de escritorio.
- **El dictado dice «Se alcanzó el límite diario del dictado por voz»:** el plan gratuito de Groq permite 100 solicitudes por día por modelo; la app ya intenta el modelo de respaldo automáticamente y solo muestra este aviso cuando ambos cupos se agotaron. Espera a que se renueve el cupo, escribe manualmente o considera el plan de pago de Groq en `console.groq.com/settings/billing`.
