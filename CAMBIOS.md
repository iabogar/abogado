# Cambios de la versión 0.4.9 (diciembre de 2026)

## Estadísticas con estilo neón (formato Regent) y tarjetas de acciones
- **Nuevo diseño de Estadísticas** (aplica a `/dashboard/estadisticas` y `/dashboard/expediente/estadisticas`, ahora sobre un componente compartido): fondo oscuro con resplandores púrpura/rosa, tarjetas suaves tipo neumórfico, héroe con el total de expedientes y líquido degradado según la tasa de cierre, pastilla para ir a los expedientes, indicadores con barras neón de actividad mensual, anillo de tasa de cierre, medidor vertical de avance de fases, ingresos estimados y cartera activa; las cuatro gráficas (estado, tipo de documento, tiempo por fase y por mes) usan la paleta neón y tooltips oscuros.
- **Tarjetas de acciones rápidas**: 14 accesos al flujo jurídico (Atención inicial, Investigación, Análisis, Redacción, Revisión, Presentación, Seguimiento y cierre, Consulta con IAbogados, Firma Jurídica, Calculadoras, Plantillas, Prompts, Marketing y Glosario) más **Exportar CSV** de las métricas y **Imprimir reporte**; el botón de exportar también está en la cabecera.
- **Verificación**: `tsc --noEmit`, ESLint, `npm test`, `npm run build` y revisión visual en escritorio y móvil.

## Calculadoras Jurídicas con paleta azul y modo noche
- **Paleta y acentos**: la página `/dashboard/calculadoras` usa las variables `--color-fondo` (#07182B), `--color-superficie` (#0A1F3D), `--color-superficie-hover` (#0E2850) y `--color-degradado-medio` (#102B4E), con acentos en oro laminado 3D (botones, marco del índice, interruptor y anillo de las tarjetas) y sin colores neón.
- **Índice estilo Firma Jurídica**: panel de vidrio con cabecera de marca, buscador con atajo ⌘K/Ctrl+K, áreas desplegables con contador y enlaces a las calculadoras, atajos a Panel general, Firma Jurídica y Estadísticas, interruptor **Modo noche** persistente en el dispositivo (`calculadoras_modo_noche`), pie de perfil y estado colapsado en riel vertical.
- **Cartas sin cambios estructurales**: se conserva la pila de cartas por área, el despliegue de tarjetas y el borde giratorio; solo cambian los colores.
- **Modo noche**: oscurece el velo de fondo y la imagen, refuerza el marco en oro y aclara los textos de acento.
- **Verificación**: `tsc --noEmit`, ESLint, `npm test`, `npm run build` y revisión visual en escritorio (día, noche y áreas desplegadas) y móvil.

## Subpáginas de calculadoras como calculadoras reales
- **Carcasa de calculadora**: las 11 subpáginas (`/dashboard/calculadoras/*`) usan ahora el componente compartido `MarcoCalculadora` y `Calculadora.module.css`: cabecera con área e icono, cuerpo tipo calculadora con barra de estado, **pantalla de resultado** (con indicador lateral dorado) y zona de controles.
- **Sin imagen de fondo**: se eliminó la imagen `/abogado5.jpeg` y el velo azul de todas las subpáginas; el fondo es negro casi puro con resplandores radiales dorados tenues y trama de puntos.
- **Cajas y controles en oro**: campos y selectores oscuros con foco dorado, bloques de periodos con borde discontinuo, botón principal con degradado dorado vertical (#CC9817 → #B9870C, borde #8B6914) y texto oscuro, botones secundarios con relieve, mensajes de error en rosa y resultados con cifras destacadas en degradado dorado claro.
- **Resultados y flujos**: las pantallas muestran el total/conclusión principal, filas de conceptos, detalle por periodo o derecho y notas legales; se conservan los pasos de liquidación laboral (3), indemnización de vejez (2), prescripción laboral, prescripción penal, cuota alimentaria, indemnización por despido, auxilio de transporte, intereses moratorios, mora art. 65, IVA bimestral y retención de honorarios.
- **Verificación**: `tsc --noEmit`, ESLint, `npm test`, `npm run build` y revisión visual en escritorio (formulario y resultado) y móvil.

## Escritorio sin secretos: cliente de la web publicada
- **La app de escritorio ya no empaqueta `.env.local`**: Electron carga directamente `https://abogado-eight.vercel.app` en una ventana nativa, igual que el APK de Android. Las claves de Turso, Anthropic, Wompi, Groq, Croma y correo quedan solo en las variables de entorno de Vercel; el instalador y la carpeta instalada ya no contienen secretos y se pueden compartir.
- **Arranque directo**: se elimina el servidor Next.js local (standalone), su lanzador y el script `preparar-escritorio.mjs`; `npm run desktop:build` solo empaqueta Electron (`electron-builder`), sin recompilar la app web y con un instalador mucho más liviano. Se conservan la pantalla de carga con logo, la sesión persistente, el zoom gradual, el dictado, las descargas y la apertura de enlaces externos (Wompi) en el navegador; si no hay internet se muestra una pantalla para reintentar.
- **Menú y registros**: nueva opción **Archivo → Abrir IAbogados en el navegador** y **Abrir carpeta de datos**; el registro pasa a `%APPDATA%\IAbogados\logs\escritorio.log`.
- **Instalador Windows 0.4.9** (`dist-escritorio/IAbogados-Setup-0.4.9.exe`) y **APK Android 0.4.9** (`dist-android/IAbogados-Android-0.4.9.apk`, versionCode 11).
- **Seguridad**: los instaladores 0.4.8 y anteriores sí incluían `.env.local`; no deben compartirse y, si ya se distribuyeron, hay que rotar las claves expuestas.
- **Requisito en Vercel**: para el dictado por voz (escritorio y respaldo web) debe estar configurada `GROQ_API_KEY` en las variables de entorno de Vercel y el despliegue se hace *Redeploy* después de agregarla.
- **Dictado por voz (ajuste web 0.4.9):** en la app de escritorio el texto se agrega mientras hablas (al detectar una pausa de ~1 s o cada 6 s como máximo, en vez de esperar a pulsar Detener o a los 60 s); los segmentos de puro silencio no se envían a Groq. Si `whisper-large-v3-turbo` agota su cupo diario, se reintenta automáticamente con `whisper-large-v3` (cupo independiente); si ambos se agotan, se muestra un mensaje claro de límite diario en lugar del error genérico. Aplica a la web publicada sin recompilar la app de escritorio.
- **Verificación**: `tsc --noEmit`, ESLint, `npm test`, prueba de humo del ejecutable empaquetado contra la web publicada, revisión de que `resources` no contiene `env` ni `.env.local`, firma/alineación del APK y generación del instalador.

---

# Cambios de la versión 0.4.8 (diciembre de 2026)

## Índice de Firma Jurídica IA con diseño Glass Sidebar y nuevas apps
- **Índice de especialidades rediseñado (Glass Sidebar)**: panel de vidrio esmerilado con cabecera de marca y botón circular para colapsar, buscador propio con atajo **⌘K / Ctrl+K**, filas de núcleo con contador y árbol de especialistas con puntos de color y pastilla esmerilada en el activo, atajos a Espacio de trabajo, Rutas de trabajo y Cómo funciona, interruptor de **Modo noche** persistente en el dispositivo y pie de perfil «Asistente IAbogados». El índice se extrae a `src/components/firma/IndiceEspecialistas.tsx`, queda fijo (`sticky`) en escritorio y conserva el estado colapsado en riel vertical.
- **Buscador unificado**: el campo de búsqueda sale de la sección de especialistas y ahora vive en el índice; los filtros por núcleo y la selección de especialistas se mantienen igual.
- **Publicación y apps**: cambios en GitHub y desplegados en Vercel; instalador Windows 0.4.8 (`dist-escritorio/IAbogados-Setup-0.4.8.exe`, NSIS x64) y APK Android 0.4.8 (`dist-android/IAbogados-Android-0.4.8.apk`, versionCode 10) con la app web actualizada.
- **Verificación**: `tsc --noEmit`, ESLint, `npm test`, `npm run build`, revisión visual del índice en escritorio y móvil (día/noche, colapsado, búsqueda y selección) y firma/alineación de los paquetes.

---

# Cambios de la versión 0.4.7 (diciembre de 2026)

## Núcleo de especialistas ampliado a 15 y contorno del índice más delgado
- **Núcleo de especialistas con 10 áreas nuevas**: se incorporan al núcleo principal **Tributario, Migratorio, Consumidor, Administrativo, Constitucional, Contratación Estatal, Seguridad Social, Salud, Ambiental y Propiedad Intelectual** (antes estaban en el núcleo de especialidades adicionales). El núcleo pasa de 5 a **15 especialistas**; el catálogo total sigue en 30 y el núcleo de adicionales queda con 11. Se actualiza la descripción del núcleo.
- **Índice de Firma Jurídica IA con contorno plano y delgado**: se elimina el marco metálico 3D grueso (anillo con bisel y sombras escalonadas); ahora tiene un borde de **1 px** con degradado azul petróleo y sombra suave, al estilo de las tarjetas de especialistas. Se conserva el interior acrílico transparente con `backdrop-filter`, el tinte azul petróleo y el botón de colapsar.
- **Instalador Windows 0.4.7**: `dist-escritorio/IAbogados-Setup-0.4.7.exe` (NSIS x64) con la app web actualizada.
- **Verificación**: `tsc --noEmit`, ESLint, `npm test`, `npm run build`, revisión visual del núcleo de 15 especialistas y del índice en escritorio, y generación del instalador.

---

# Cambios de la versión 0.4.6 (diciembre de 2026)

## Índice de Firma Jurídica IA en azul petróleo acrílico y con botón de colapsar
- **Color azul petróleo**: el marco metálico niquelado 3D y el tinte del vidrio pasan de azul a **azul petróleo** (tonos `#073B4C`, `#0D4A5D`, `#2A8798`).
- **Acrílico transparente real**: el marco ahora es solo un anillo de cromo azul petróleo (recortado con máscara CSS) para no teñir el interior; la lámina central es vidrio con `backdrop-filter` (desenfoque 26 px, saturación 180 %), tinte oscuro transparente y reflejo diagonal tenue. Se ve el fondo difuminado a través del panel.
- **Botón de colapsar**: en la cabecera del índice hay un botón con icono `PanelLeftClose` para plegarlo a una columna estrecha de 76 px con `PanelLeftOpen`, icono y etiqueta vertical «Especialidades»; en móvil se despliega a lo ancho. Se puede volver a expandir en cualquier momento.
- **Instalador Windows 0.4.6**: `dist-escritorio/IAbogados-Setup-0.4.6.exe` (NSIS x64) con la app web actualizada.
- **Verificación**: `tsc --noEmit`, ESLint, `npm test`, `npm run build`, revisión visual en escritorio y móvil (expandido y colapsado) y generación del instalador.

---

# Cambios de la versión 0.4.5 (diciembre de 2026)

## Índice del dashboard reorganizado y acrílico niquelado en Firma Jurídica IA
- **Índice del dashboard (barra lateral) sin botones repetidos**:
  - Se eliminan los tres accesos rápidos duplicados del riel blanco (Calculadoras, Glosario y Términos procesales); ahora aparecen una sola vez en la sección **Accesos** del índice. El riel conserva el botón para colapsar y la etiqueta vertical de la sección activa.
  - Se deja un único botón para colapsar el índice (el del riel), quitando el botón repetido de la cabecera.
  - **Expedientes** ahora enlaza a `/dashboard#expedientes` (y hace scroll si ya estás en el dashboard), en lugar de repetir el enlace genérico a `/dashboard`; se quitó el contador fijo «3».
- **Índice de especialidades de Firma Jurídica IA** con acabado de **acrílico transparente casi como vidrio** y **marco 3D azul niquelado más grueso**:
  - Panel interior con `backdrop-filter` (desenfoque 26 px, saturación 190 %), fondo muy transparente, reflejo diagonal tipo vidrio y brillos internos.
  - Marco exterior de 8 px con gradiente de cromo azul niquelado, bisel interno, sombras de profundidad en varios niveles y resplandor azul.
  - Botones de núcleo con borde metálico azul en 3D y especialistas en vidrio translúcido con realce dorado para el activo.
- **Instalador Windows 0.4.5**: `dist-escritorio/IAbogados-Setup-0.4.5.exe` (NSIS x64) con la app web actualizada.
- **Verificación**: `tsc --noEmit`, ESLint de los archivos tocados, `npm test`, `npm run build`, revisión visual en navegador y generación del instalador.

---

# Cambios de la versión 0.4.4 (diciembre de 2026)

## App de escritorio: dictado por voz que funciona y zoom gradual
- **Dictado por voz en la app instalada**: Electron no permite usar el reconocimiento de voz del navegador (fallaba de inmediato al pulsar el micrófono y desactivaba el botón). Ahora la app de escritorio graba segmentos de unos 6 segundos con `MediaRecorder` y los transcribe en el servidor con Groq Whisper (`whisper-large-v3-turbo`, idioma español).
  - Nueva ruta `POST /api/v1/ia/dictado`: exige sesión, recibe el audio como `multipart/form-data` (campo `audio`), valida tamaño (máximo 10 MB) y formato (WebM, OGG, WAV, MP3, MP4/M4A, AAC o FLAC) y devuelve `{ texto }`. No consume consultas IA del plan.
  - La clave `GROQ_API_KEY` vive solo en el servidor; en la app de escritorio va incluida en el `.env.local` empaquetado. Se documentó en `.env.example` (con `GROQ_MODELO_DICTADO` opcional).
  - El hook `useDictado` se reescribió: en Chrome/Edge sigue usando el reconocimiento del navegador y, si falla por red o servicio no disponible, pasa automáticamente a la grabación con transcripción en el servidor. En Electron usa siempre el motor de grabación + Groq y ya no se desactiva el botón.
  - La interfaz muestra «Escuchando…» / «Dictando… transcribiendo el audio.» / «Transcribiendo el último segmento…» y mensajes claros de permiso de micrófono o de red. El dictado funciona en el chat de Firma Jurídica y en los campos dictables de Prompts.
  - Electron permite el micrófono en la sesión con `setPermissionRequestHandler` y `setPermissionCheckHandler`.
- **Zoom gradual en la app de escritorio**: `Ctrl` + rueda del ratón, `Ctrl + =`/`+`, `Ctrl + -` y `Ctrl + 0` (100 %) ajustan el zoom en pasos de 10 % entre 50 % y 200 %; también están en el menú **Ver** (que ahora queda visible) con un aviso flotante del porcentaje. El nivel se guarda en `%APPDATA%\IAbogados\preferencias.json` y se restaura al abrir la app.
- **Pruebas**: 8 pruebas nuevas en `npm test` para la ruta y el servicio de dictado (sesión, audio faltante, formato inválido, tamaño excesivo, transcripción simulada, segmento sin voz, error de transcripción y `DICTADO_NO_DISPONIBLE` sin `GROQ_API_KEY`). Se verificó además el dictado completo dentro de Electron con micrófono simulado y la transcripción real con Groq, el zoom por teclado y su persistencia.
- **Instalador Windows 0.4.4**: `dist-escritorio/IAbogados-Setup-0.4.4.exe` (NSIS x64). Incluye también los avances de Firma Jurídica ya publicados en 0.4.3 (30 especialistas, índice lateral, dictado continuo y adjuntos de soporte en el chat). Android sigue en 0.4.2.
- **Verificación**: `tsc`, ESLint de los archivos tocados, `npm test`, `npm run build`, pruebas de escritorio en Electron y generación del instalador.

---

# Cambios de la versión 0.4.3 (diciembre de 2026)

## Firma Jurídica IA: 14 especialistas con el asistente de IAbogados
- **Nuevo apartado «Firma Jurídica»** (`/dashboard/firma-juridica`): botón principal en el índice, después de «Gestión de Casos» (el índice pasa a 6 principales y, en modo colapsado, a 5 orbes-enlace + 1 botón de grupo). La página se abre sin índice lateral, con su propio botón «← Dashboard», igual que las páginas de gestión.
- **14 especialistas en 3 núcleos**, inspirados en la referencia de firma jurídica con IA:
  - *Núcleo de especialistas*: Dorian IA (Derecho Civil), Alba IA (Derecho de Familia), Max IA (Derecho Laboral), Saúl IA (Derecho Empresarial) y Kai IA (Derecho Penal).
  - *Núcleo de operaciones y estrategia*: Lexi IA (Redacción de Escritos), Sofía IA (Retórica y Oralidad), Yuri IA (Investigación Jurídica) y Nyx IA (Estrategia Procesal).
  - *Núcleo de especialidades adicionales*: Delphi IA (Sucesiones), Eros IA (Tributario), Milo IA (Migratorio), Rex IA (Protección al Consumidor) y Eren IA (Derecho Digital y Protección de Datos).
- **Página completa**: presentación, buscador y filtros por núcleo, tarjetas de los 14 especialistas, espacio de trabajo con el perfil del especialista (funciones y marco legal de referencia), chat con el Asistente Jurídico de IAbogados (logo de IAbogados en cabecera, bienvenida y respuestas), rutas de trabajo sugeridas, marco legal transversal, cómo funciona y aviso de uso responsable. El contenido de cada especialista vive en `src/lib/firma-juridica.ts`.
- **Chat con Claude**: nueva ruta `POST /api/v1/ia/firma` que exige sesión, respeta el límite de consultas IA del plan, resuelve al especialista en el servidor por id y ejecuta a Claude con las reglas de fuentes, las herramientas de la base normativa y jurisprudencial de IAbogados y la verificación automática de citas. Cada respuesta consume 1 consulta IA (auditoría tipo `firma`, sin expediente). Mantiene `SALDO_IA_AGOTADO` (HTTP 402, mensaje acordado y sin descontar cuota), 429 con enlace a planes y 401 con enlace a iniciar sesión.
- **Experiencia de uso**: sugerencias por especialista, contexto del caso opcional, historial y contexto persistidos en el navegador por especialista (`localStorage`), Enter envía / Shift+Enter nueva línea, copiar respuesta y «Nueva conversación».
- **Estética**: fondo de color atractivo con gradientes y auroras (sin imagen de fondo) y lajas de acrílico más transparentes, casi cristal puro, con los colores del proyecto (azul profundo y dorado).
- **Datos**: sin tablas nuevas ni migración de base de datos.
- **Pruebas**: 20 pruebas nuevas en `npm test` (catálogo de 14 especialistas y 3 núcleos, instrucciones y contexto, normalización del historial, API con Claude simulado, seguimiento con historial, identidad de cada especialista, consumo y auditoría tipo `firma`, límite 429 y `SALDO_IA_AGOTADO` sin descontar cuota) y flujo completo en Playwright (índice, página, buscador, filtros, chat, persistencia, rutas de trabajo y errores de IA).
- **Reversión**: respaldos en `respaldos/firma-juridica/` y `scripts/revertir-firma-juridica.mjs` (`--comprobar`, `--forzar`); `git revert` como alternativa.
- **Instaladores**: no se regeneran en esta versión (Windows y Android siguen en 0.4.2); se actualizarán cuando se pidan.
- **Verificación**: `tsc`, ESLint de los archivos tocados, `npm test`, `npm run build` y pruebas Playwright en localhost y en producción.

---

# Cambios de la versión 0.4.2 (diciembre de 2026)

## Gestión de Casos: Atención inicial y Seguimiento y cierre
- **Atención inicial** (`/dashboard/atencion-inicial`): nueva página para la consulta y aceptación del caso. Registra cliente, cédula, contacto, materia, asunto, relato de los hechos, conflicto de interés, revisión de términos/prescripción y honorarios. Cada consulta queda pendiente y desde la misma tarjeta se puede **aceptar** (creando un expediente nuevo o vinculándola a uno existente) o **rechazar** con su motivo; también se puede volver a pendiente o eliminar solo el registro de la consulta. Si hay conflicto de interés, la aceptación se bloquea.
- **Seguimiento y cierre** (`/dashboard/seguimiento-cierre`): nueva página con el monitoreo judicial del dashboard (resumen y «Consultar todos»), la lista de expedientes con filtros Todos/Activos/Cerrados, monitoreo judicial por expediente y las acciones de **cerrar el caso** (fecha, resultado y observaciones) y **reabrir caso**. El cierre marca el expediente como `cerrado` y deja de incluirlo en el monitoreo automático; al reabrirlo vuelve a `activo`.
- **Ciclo de atención en el índice**: el subgrupo ahora muestra los 7 pasos de la estructura acordada: 1 Atención inicial, 2 Investigación (con «Consulta con IAbogados» anidada como hijo), 3 Análisis, 4 Redacción, 5 Revisión, 6 Presentación y 7 Seguimiento y cierre. «Consulta con IAbogados» dejó de ser un principal suelto y vive dentro de Investigación, tal como en la estructura; el resto de principales queda: Dashboard, Gestión de Casos, Marketing, Plantillas y Prompts. Las cinco páginas de fase originales no se modificaron.
- **Datos y API**: nuevas tablas `atenciones_iniciales` y `expedientes_cierres` (migración idempotente `db/migracion/gestion-casos-atencion-cierre.sql`, aplicada a Turso con `scripts/migrar-gestion-casos.mjs`), rutas `/api/v1/atenciones-iniciales` (GET/POST), `/api/v1/atenciones-iniciales/[id]` (PATCH/DELETE) y `/api/v1/cierres` (GET/POST/DELETE). El esquema base (`db/schema.sql`) incluye también las columnas `cedula_cliente` y `consentimiento_fecha` de `expedientes` para coincidir con Turso.
- **Pruebas**: 12 pruebas nuevas en `npm test` (atención inicial, aceptación con expediente, conflicto de interés, aislamiento por abogado, cierre, validación de fecha, listado y reapertura).
- **Reversión**: respaldos en `respaldos/gestion-casos-ciclo/` y `scripts/revertir-gestion-casos-ciclo.mjs` (`--comprobar`, `--forzar`, `--tablas`); `git revert` como alternativa.
- **Instaladores 0.4.2**: Windows `dist-escritorio/IAbogados-Setup-0.4.2.exe` (NSIS x64, 136,8 MB) y Android `dist-android/IAbogados-Android-0.4.2.apk` (1,06 MB, versionCode 9, firma v2+v3 verificada); `scripts/compilar-android.mjs` usa por defecto el versionCode 9 y `android/LEEME.md` quedó actualizado. Ambos incluyen las páginas nuevas; los archivos generados no se versionan en Git (`dist-escritorio/` y `dist-android/` están ignorados).
- **Verificación**: `tsc`, ESLint de los archivos tocados, `npm test`, `npm run build` y pruebas Playwright en localhost y en producción.

---

# Cambios de la versión 0.4.1 (diciembre de 2026)

## Índice: «Gestión de Casos» agrupa el ciclo de atención de consultas
- **Grupo «Gestión de Casos»**: en el índice glass, las cinco fases que estaban sueltas (Investigación, Análisis, Redacción, Revisión y Presentación) ahora cuelgan de un principal desplegable llamado «Gestión de Casos», junto con «Expedientes».
- **Ciclo de atención**: dentro del grupo, el subgrupo «Ciclo de atención» reúne las 5 fases numeradas (1 Investigación → 2 Análisis → 3 Redacción → 4 Revisión → 5 Presentación) y se pliega o despliega con su chevron. En el código esas páginas se titulan «Fase 1»… «Fase 5»; aquí se llama «Ciclo de atención» porque es la atención completa de una consulta sin expediente. El ciclo interno del expediente ya creado (`/dashboard/expediente/[id]`) no se tocó.
- **Páginas de fase intactas**: los enlaces llevan a las mismas rutas (`/dashboard/investigacion`, `/dashboard/analisis`, `/dashboard/redaccion`, `/dashboard/revision`, `/dashboard/presentacion`) y sus páginas no se modificaron.
- **Modo colapsado**: el orbe de «Gestión de Casos» (maletín) expande el índice y abre el grupo y el ciclo; conserva tooltip, indicador de activo y el resto de orbes. El grupo y el ciclo recuerdan estar cerrados solo mientras sigues en la misma ruta.
- **Estética**: mismos vidrios, hover blanco hacia el riel, chevrons animados, foco visible y `prefers-reduced-motion`; el borde inferior del índice se difumina cuando quedan secciones por desplazar.
- **Reversión**: respaldo en `respaldos/indice-gestion-casos/` y `scripts/revertir-indice-gestion-casos.mjs` (restaura la v0.4.0; `git revert` como alternativa).
- **Verificación**: 60 pruebas de interacción en Chromium, `tsc`, `npm test` y `npm run build`; desplegado en `https://abogado-eight.vercel.app`. Los instaladores 0.4.0 no se regeneraron; se actualizarán cuando se pidan.

---

# Cambios de la versión 0.4.0 (diciembre de 2026)

## Índice del dashboard con estilo glassmorphism
- **Nuevo diseño del índice**: se reemplaza únicamente la apariencia del menú lateral por un panel flotante de vidrio azul con riel blanco deslizante, inspirado en el reel «Glassmorphism Slider Menu» de Sithub. Se conservan todas las secciones, accesos rápidos, búsqueda, plan, consumo de IA, modales y demás funciones del panel.
- **Riel blanco**: botón para colapsar/expandir, accesos rápidos (Calculadoras, Glosario, Términos procesales), etiqueta vertical de la sección activa, ítems en píldoras que se funden con el riel al pasar el cursor o estar activos, tarjeta de plan con anillo de consumo de IA y botón «Upgrade», aviso de prueba y menú de cuenta flotante (Perfil, Configuración, Cerrar sesión).
- **Modo colapsado**: orbes de vidrio con tooltips, indicador de sección activa, lupa que expande y enfoca el buscador y atajo `Ctrl+B` / `⌘B` para expandir o colapsar. El ancho inicial del índice pasa de 260 px a 290 px (78 px colapsado).
- **Accesibilidad**: foco visible, etiquetas ARIA y respeto por `prefers-reduced-motion`.
- **Versión 0.4.0**: desplegada en la web (`https://abogado-eight.vercel.app`), con instalador de Windows (`IAbogados-Setup-0.4.0.exe`) y APK Android (`IAbogados-Android-0.4.0.apk`, versionCode 8).

---

# Cambios de la versión 0.3.1 (diciembre de 2026)

## Ajustes del Asistente IA de prompts
- **Saldo de IA agotado**: cuando Anthropic rechaza la llamada por falta de créditos (`credit balance is too low`), el asistente muestra «El saldo de la IA se agotó. Avisa al administrador y recarga saldo para continuar.» en lugar del error genérico. No descuenta consultas del plan ni muestra el botón de reintentar mientras falte saldo. El mismo mensaje se usa en las demás rutas de IA.
- **Botón compacto**: el acceso al Asistente IA ahora es un botón pequeño con el logo de IAbogados y efecto 3D de hendidura, junto al texto de ayuda; ya no ocupa todo el ancho.
- **Pruebas**: detección del error de saldo de Anthropic y respuesta `SALDO_IA_AGOTADO` (HTTP 402) de la ruta de prompts sin consumir cuota.
- **Versión 0.3.1**: instalador de Windows (`IAbogados-Setup-0.3.1.exe`) y APK Android (`IAbogados-Android-0.3.1.apk`, versionCode 7).

---

# Cambios de la versión 0.3.0 (diciembre de 2026)

## Asistente Jurídico IA en los prompts
- **Botón con logo y efecto 3D**: en el detalle de cada prompt aparece el botón «Ejecutar con el Asistente Jurídico IA», con el logo de IAbogados y relieve 3D que se hunde (efecto de hendidura) al presionarlo.
- **Modal Asistente Jurídico IA**: cabecera con logo, nombre, subtítulo y botón de cierre; explicación de para qué sirve; saludo con la mascota de IAbogados; preguntas sugeridas; campo de texto con envío por `Enter` y nueva línea con `Shift+Enter`.
- **Ejecución real del prompt con Claude**: al abrir el modal se ejecuta el prompt diligenciado (el servidor lo reconstruye desde la base con los valores del formulario) mediante el agente jurídico existente, que consulta normas y jurisprudencia y verifica las citas. Las preguntas posteriores son de seguimiento, sin salir de la página.
- **Seguridad, planes y auditoría**: nueva ruta `POST /api/v1/ia/prompts` con sesión obligatoria, validación de campos obligatorios y tamaños, límite de consultas IA del plan, registro en `consultas_ia` (tipo `prompt`) y claves de Anthropic solo en el servidor.
- **Pruebas**: helpers del asistente y pruebas de la ruta con Claude simulado (ejecución, seguimiento, validaciones, límite y auditoría).
- **Versión 0.3.0**: instalador de Windows (`IAbogados-Setup-0.3.0.exe`) y APK Android (`IAbogados-Android-0.3.0.apk`, versionCode 6).

---

# Cambios de la versión 0.2.3 (diciembre de 2026)

## Consulta con IAbogados: catálogo completo en español
- **Marca en la interfaz**: «Consulta con Croma» pasa a «Consulta con IAbogados» en dashboard, menú lateral, encabezados, PDF y documentación; los mensajes del monitoreo ahora citan la Rama Judicial.
- **Catálogo traducido (651 servicios)**: nueva capa de traducción localizada (`catalogo.es.json` y `etiquetas.es.json`) generada con `npm run croma:traducir`; nombres, descripciones, fuentes, campos, opciones y valores se muestran en español sin cambiar ids, rutas, enums ni el JSON original de respuesta.
- **Revisión editorial**: se corrigieron títulos y etiquetas de claves con acepciones equivocadas (proyectos de ley, adjudicaciones, dictámenes, providencias, montos en COP/USD, etc.) y se eliminaron restos de la marca anterior en los textos visibles.
- **Pruebas**: comprobaciones nuevas de integridad del catálogo localizado, etiquetas de formulario y capa legible en español.
- **Versión 0.2.3**: instalador de Windows (`IAbogados-Setup-0.2.3.exe`) y APK Android (`IAbogados-Android-0.2.3.apk`, versionCode 5).

---

# Cambios de la versión 0.2.2 (diciembre de 2026)

## Prompts para abogados: 15 áreas activas
- **Catálogo completo**: se importaron a Turso los 1.503 prompts de https://promptsramasdelderecho.netlify.app/ (1.489 nuevos; los 14 de Calculadoras que coinciden se omitieron porque ya estaban cargados a mano, junto con 10 calculadoras adicionales). Quedan **1.513 prompts activos** en las 15 áreas.
- **Script reutilizable**: `npm run prompts:importar` descarga la página, genera los campos del formulario y la plantilla de cada prompt y los guarda sin duplicar. Acepta `--dry-run` y `--archivo`.
- **Dashboard → Prompts**: todas las áreas muestran su conteo real y quedan habilitadas; cada categoría tiene buscador por palabra clave (sin importar tildes) y el detalle muestra el área del prompt y reemplaza los campos opcionales vacíos con la nota original.
- **Versión 0.2.2**: instalador de Windows (`IAbogados-Setup-0.2.2.exe`) y APK Android (`IAbogados-Android-0.2.2.apk`, versionCode 4).

---

# Cambios de la versión 0.2.1 (diciembre de 2026)

## Consultas con Croma: resultados legibles y PDF
- **Filtros del panel**: los indicadores «servicios», «de Colombia», «consultas en vivo» y «países» ahora son botones que llevan al catálogo con el filtro aplicado. Se añadió el filtro por modalidad del servicio (en vivo, base de datos o consulta directa) y un selector de países.
- **Resultado en español**: nueva vista legible (activa por defecto) con etiquetas traducidas, fechas en formato colombiano, listas paginadas y resumen especial de radicado; el JSON original sigue disponible en su propia pestaña.
- **PDF profesional**: botón «Descargar PDF» que genera en el navegador un informe con la marca IAbogados, logo, parámetros realmente ejecutados, resultado en español paginado, numeración y descargo de responsabilidad.
- **Versión 0.2.1**: instalador de Windows (`IAbogados-Setup-0.2.1.exe`) y APK Android (`IAbogados-Android-0.2.1.apk`, versionCode 3).

---

# Cambios de la versión 0.2 (auditoría de diciembre de 2026)

## 🔒 Seguridad
| Problema encontrado | Corrección |
|---|---|
| `GET/POST /expedientes/[id]/fases` sin autenticación: cualquiera podía leer o sobrescribir casos | Exige sesión y que el expediente sea del usuario. Solo se aceptan las 5 fases válidas, con tamaño máximo |
| `/ia/analisis`, `/ia/redaccion` y `/ia/revision` permitían usar expedientes de otros abogados | Todas las rutas de IA usan `obtenerExpedientePropio()` (filtro por `abogado_id`) |
| `POST /suscripcion` activaba Premium gratis con un "pago simulado" | Eliminado. Los planes solo se activan cuando Wompi confirma el pago |
| Canje de código beta sin sesión y con `abogado_id` tomado del cuerpo | El ID sale del token; reserva atómica de usos; un abogado no repite el mismo código |
| Webhook de Wompi aceptaba eventos sin firma | Firma obligatoria (checksum del evento), validación de monto y moneda, idempotencia |
| Secretos JWT de respaldo escritos en el código | `JWT_SECRET` obligatorio (mínimo 32 caracteres); si falta, la app falla |
| Login sin límite de intentos | Bloqueo de la cuenta 15 minutos tras 5 fallos, más un límite por IP |
| Contraseñas de 6 caracteres | Mínimo 8, con letras y números; bcrypt con costo 12 |
| Respaldos con usuarios, hashes, chats y 205 códigos beta en el repositorio público | Carpeta `backups/` y guía de códigos eliminadas; `.gitignore` nuevo; códigos generados con script y guardados fuera de git |
| Historial del chat enviado por el navegador (se podían fabricar mensajes del asistente) | El historial se lee de la base de datos |
| Sentry con grabación de sesión (Replay) de pantallas con información de clientes | Replay eliminado; DSN por variable de entorno; sin datos personales |
| Sin cabeceras de seguridad | X-Frame-Options, HSTS, nosniff, Referrer-Policy y Permissions-Policy |
| Datos de expedientes usados como instrucciones por la IA | Los prompts delimitan el contenido del caso y ordenan ignorar instrucciones incrustadas |

## ⚖️ Calidad jurídica
| Problema encontrado | Corrección |
|---|---|
| Base "verificada" con sentencias de relleno (SL 12345-2019, SC 99999-2020, C-777/20…) y datos equivocados (C-507/04, SU-095/18, T-276/91…) | La tabla `sentencias` empieza **vacía** y solo se llena desde la relatoría oficial (script) o un CSV con URL obligatoria |
| Normas resumidas o mal asignadas (art. 137 CPACA, art. 2356 C.C., arts. 6/7/11 D. 2591…) | La tabla `normas` empieza vacía y se carga con **texto literal** desde la Secretaría del Senado, con vigencia y URL de fuente |
| Términos procesales con plazos y artículos errados | Quedan **inactivos** hasta que un abogado los revise |
| La IA recibía fragmentos de 150-250 caracteres y los completaba de memoria | Agente con herramientas: busca, lee el artículo completo y la sentencia antes de citar |
| Sin verificación de lo que la IA escribe | Verificador de citas en todas las respuestas: ✅ con fuente oficial o ⚠️ "no verificada" |
| La etiqueta "(VERIFICADA)" se aplicaba a todo lo que estuviera en la base | Se distingue "en la base" de "revisado por una persona" (`verificado = 1`) |
| Texto de la portada ("Constitución y sus decretos reglamentarios", "aislamiento total") | Texto preciso y honesto |

## 🐛 Errores de lógica y costos
| Problema encontrado | Corrección |
|---|---|
| Cada consulta hacía una llamada extra a Anthropic ("hi") para elegir el modelo | Modelo por variable de entorno (`ANTHROPIC_MODEL`) |
| Dos contadores de IA, planes en mayúscula y minúscula: todos quedaban con 10 consultas, incluso los que pagaban | Un solo contador (`consultas_ia_usadas`), planes en minúscula, límite desde la tabla `planes`, reinicio cada 30 días |
| Precios distintos en dos lugares (PRO $59.900 y $49.900) | El precio sale solo de la tabla `planes` |
| Glosario nunca llegaba a la IA (error de parámetros SQL) | Corregido (ahora es una herramienta del agente) |
| `/ia/buscar-normas` consultaba columnas inexistentes | Eliminada; la búsqueda usa FTS5 con ranking BM25 |
| Creación de pago con la API de transacciones sin tokenizar tarjeta | Wompi Web Checkout con firma de integridad |
| Sin límite de expedientes por plan | Se aplica `max_expedientes` del plan |
| Sin aceptación de términos ni política de datos | Casilla obligatoria en el registro, con fecha guardada; páginas `/terminos` y `/privacidad` (borradores) |
| Posts de marketing generados por un abogado se publicaban en el kit compartido de todos | Se devuelven solo a quien los generó |
| Sin auditoría de costos | Tabla `consultas_ia`: tokens, caché y citas no verificadas por consulta (`npm run estado:base`) |

## 🧪 Pruebas incluidas
- `npm test`: parser de normas, búsqueda, verificador y agente (con IA simulada).
- `tests/seguridad.e2e.mjs`: 31 pruebas de punta a punta (aislamiento entre cuentas, pagos, webhook, bloqueo de login, límites).

---

# 🗺️ Lo que sigue (hoja de ruta sugerida)

1. **Contenido legal:** cargar y revisar las normas de las áreas piloto; sumar sentencias de la Corte Suprema y del Consejo de Estado por CSV; ampliar el catálogo (Ley 100 de 1993, Código de Comercio, Código Penal, CPP…).
2. **Banco de evaluación:** 50 a 100 preguntas reales por área con respuesta revisada por un abogado; medir aciertos y citas no verificadas antes de cada despliegue.
3. **Expedientes con documentos:** subida de PDF con extracción de texto (y OCR para escaneados).
4. **Seguimiento de procesos por radicado** (Consulta de Procesos de la Rama Judicial) y **cálculo de términos** en días hábiles, con festivos y vacancia judicial.
5. **Cuenta:** recuperación de contraseña y verificación de correo (requiere un proveedor de correo, p. ej. Resend), doble factor y sesión en cookie `httpOnly`.
6. **Verificación de tarjeta profesional** contra el certificado de vigencia del SIRNA (revisión manual al inicio).
7. **Exportar a Word** los documentos redactados con formato de demanda/tutela.
8. **Frontend:** algunas pantallas heredadas usan funciones antes de declararlas dentro de `useEffect` (avisos `react-hooks/immutability` de `npm run lint`). Funcionan, pero conviene ordenarlas al ir rediseñando.
