# ⚖️ IAbogados

> **Experiencia Inteligente en el Derecho** · Plataforma de IA jurídica para abogados en Colombia.

IAbogados combina una **base propia de normas y jurisprudencia tomada de fuentes oficiales** con un **agente de IA (Claude)** que consulta esa base antes de responder. Después, un **verificador automático revisa cada cita**: muestra la fuente oficial de las que están en la base y marca las que el abogado debe revisar.

---

## 🧱 Tecnología

| Capa | Herramienta |
|---|---|
| App web | Next.js 16 (App Router) + React 19 + Tailwind 4 |
| Base de datos | Turso (libSQL/SQLite) con búsqueda de texto completo FTS5 |
| IA | Anthropic Claude (Sonnet para análisis, Haiku para marketing) con herramientas y caché de prompts |
| Pagos | Wompi (Web Checkout con firma de integridad + webhook firmado) |
| Despliegue | Vercel |
| App de escritorio | Electron 45 (Windows x64) como cliente de la web publicada en Vercel |
| App Android | WebView nativa en Java + APK firmado (Android 7.0 o superior) |

---

## 🚀 Puesta en marcha (paso a paso)

### 1. Requisitos en tu PC
- [Node.js 20 o superior](https://nodejs.org)
- [Git](https://git-scm.com)
- Una cuenta en [Turso](https://turso.tech), [Vercel](https://vercel.com), [GitHub](https://github.com) y una clave de API de [Anthropic](https://console.anthropic.com)

### 2. Instalar dependencias
Abre una terminal en esta carpeta y ejecuta:
```bash
npm install
```

### 3. Crear la base de datos en Turso
```bash
# Instala la CLI de Turso (una sola vez): https://docs.turso.tech/cli/installation
turso auth login
turso db create iabogados
turso db show iabogados --url          # copia la URL
turso db tokens create iabogados       # copia el token
```
Copia `.env.example` como `.env.local` y llena **todas** las variables (ver comentarios dentro del archivo).

Crea las tablas y los datos base (elige **una** de las dos opciones):
```bash
# Opción A: con el script del proyecto (usa .env.local)
npm run db:init

# Opción B: con la CLI de Turso
turso db shell iabogados < db/schema.sql
turso db shell iabogados < db/seed.sql
```

### 4. Cargar las normas oficiales
Los scripts descargan el **texto literal** desde la Secretaría del Senado. Primero se revisa y después se inserta:
```bash
npm run cargar:normas -- --norma=CST              # descarga y guarda data/normas/CST.json para revisarlo
npm run cargar:normas -- --norma=CST --insertar   # si se ve bien, lo inserta en Turso
npm run cargar:normas -- --todas --insertar       # todo el catálogo: CP, CST, CPTSS, CPACA, D2591, L1755, CC, CGP
```
Sentencias de la Corte Constitucional (edita `data/sentencias-cc.txt` con los números que quieras):
```bash
npm run cargar:sentencias                # genera data/sentencias-cc.json para revisar
npm run cargar:sentencias -- --insertar
```
Sentencias de la Corte Suprema o del Consejo de Estado: llena un CSV (el formato está al inicio de `scripts/importar-sentencias-csv.ts`) y ejecuta:
```bash
npm run importar:sentencias -- --archivo=data/mis-sentencias.csv --insertar
```
Para ver cómo va la base:
```bash
npm run estado:base
```

> ⚠️ Estos scripts se probaron con páginas de ejemplo, pero no contra el sitio real del Senado: no había acceso desde el entorno donde se construyeron. En la primera ejecución **revisa el JSON** antes de usar `--insertar`. Si una URL cambió, se corrige en `src/lib/catalogo-normas.ts`; si el formato de la página cambió, en `scripts/lib/parser-senado.ts`.

### 5. Probar en tu PC
```bash
npm test          # pruebas automáticas (no necesitan internet)
npm run dev       # abre http://localhost:3000
```

### 6. Subir a un repositorio NUEVO de GitHub (privado)
```bash
git init
git add .
git commit -m "IAbogados v0.2"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```
Antes del primer `git push` confirma que `.env.local` **no** aparece en `git status`.

### 7. Desplegar en Vercel
1. En Vercel: **Add New → Project → Import** tu repositorio.
2. En **Environment Variables** pega las mismas variables de tu `.env.local`, con `NEXT_PUBLIC_APP_URL` igual a la URL que te asigne Vercel.
3. **Deploy.**
4. **Dictado por voz:** incluye `GROQ_API_KEY` (la misma de tu `.env.local`) en Vercel. Sin ella, el dictado de la app de escritorio y el respaldo del dictado web responden «El dictado por voz no está configurado en este servidor». Si agregas o cambias variables después del despliegue, haz **Redeploy** para que las tome.
5. Si el despliegue falla porque `maxDuration` supera el límite de tu plan, baja el valor en `src/app/api/v1/ia/*/route.ts`.

### 8. Configurar Wompi
- En el panel de Wompi registra la URL de eventos: `https://TU-APP.vercel.app/api/v1/wompi/webhook`
- Haz primero una compra con las **llaves de prueba (sandbox)** y confirma en la tabla `suscripciones` que el plan se activa.
- Revisa en la documentación vigente de Wompi el esquema de firma de eventos y el de firma de integridad del Web Checkout. Están implementados en `src/app/api/v1/wompi/webhook/route.ts` y `src/app/api/v1/suscripcion/crear/route.ts`.

### 9. Códigos beta
```bash
npm run codigos:beta -- --cantidad=20 --dias=90
```
Los códigos se imprimen en pantalla y se guardan en `privado/`, una carpeta que **no** se sube a GitHub.

### 10. Consultas con IAbogados
El **Dashboard → Consulta con IAbogados** (`/dashboard/croma`) expone los servicios de datos públicos dentro de IAbogados: consultas destacadas en español (procesos judiciales, jurisprudencia, antecedentes, empresas, contratación estatal, vehículos, salud, predios, etc.), buscador del catálogo completo en español por país, fuente y modalidad (en vivo, base de datos o consulta directa), formulario dinámico para cada servicio, historial local y seguimiento de trabajos asíncronos. La capa de traducción del catálogo se genera con `npm run croma:traducir` y se guarda en `src/lib/croma/catalogo.es.json` y `src/lib/croma/etiquetas.es.json`.

- Los indicadores del panel superior («servicios», «de Colombia», «consultas en vivo» y «países») son **botones de filtro**: llevan al catálogo con el filtro correspondiente aplicado. El botón «países» abre además un selector con todos los países disponibles.
- Al ejecutar una consulta, el resultado se muestra en español legible (pestaña **Vista en español**, activa por defecto) con etiquetas y valores traducidos, fechas en formato colombiano y listas paginadas; la pestaña **JSON original** conserva la respuesta completa para copiar o descargar. El resumen especial de radicado se mantiene.
- El botón **Descargar PDF** genera en el navegador un informe profesional con la marca IAbogados: cabecera, logo, fecha de expedición, parámetros realmente ejecutados, resultado en español paginado, número de página y descargo de responsabilidad. La lógica está en `src/lib/croma/legible.ts` (traducción) y `src/lib/croma/pdf.ts` (PDF con `jspdf`).
- Requiere `CROMA_API_KEY` en `.env.local` (y en Vercel). La clave **solo** se usa en el servidor (`src/lib/croma/servidor.ts`) y nunca se envía al navegador ni se registra en los logs.
- El catálogo local está en `src/lib/croma/catalogo.json` (original de la API) y su traducción en `catalogo.es.json` / `etiquetas.es.json`. Para actualizar el catálogo ejecuta `npm run croma:catalogo` y luego `npm run croma:traducir` (no consume créditos).
- Las consultas en vivo y algunas consultas directas descuentan créditos de la cuenta contratada. Los errores de créditos (402), límite (429) y credenciales se muestran con mensajes claros en la interfaz.

### 11. Prompts para abogados
El **Dashboard → Prompts** (`/dashboard/prompts`) agrupa los prompts en 15 áreas (documento a la medida, contratos, demandas, laboral, penal, policía, familia, tutela, disciplinario, estado, empresas, analizar, calculadoras, mi despacho y otras). Cada área permite buscar por palabra clave y cada prompt abre un formulario con los datos del caso, dictado por voz y copia del prompt final.

- Para cargar o actualizar los prompts desde https://promptsramasdelderecho.netlify.app/ ejecuta `npm run prompts:importar` (necesita `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN` en `.env.local`). Es idempotente: no duplica y conserva los prompts de Calculadoras ya cargados.
- `npm run prompts:importar -- --dry-run` muestra el resumen por área sin escribir en la base.
- La UI usa `/api/v1/prompts?conteo=1` para los totales por área y la lógica de plantillas está en `src/lib/prompts/plantilla.ts`.

---

## 💻 App de escritorio para Windows (cliente de la web)

IAbogados también se instala como **aplicación de escritorio** con todas sus secciones (dashboard, expedientes, IA, calculadoras, plantillas, monitoreo, etc.). La app abre su propia ventana nativa de Electron, sin navegador, y carga la versión publicada de la plataforma (`https://abogado-eight.vercel.app`), igual que la app de Android.

**No incluye claves ni `.env.local`**: la base de datos (Turso), la IA (Anthropic), los pagos (Wompi), el dictado (Groq) y el monitoreo siguen en el servidor de Vercel. El instalador se puede compartir sin riesgo de filtrar secretos. **Necesita internet** para funcionar.

```bash
# 1. Abrir la ventana de escritorio (sin compilar nada)
npm run desktop:start

# 2. Generar el instalador para Windows
npm run desktop:build        # deja dist-escritorio/IAbogados-Setup-0.4.9.exe
```

- **Sesión y preferencias:** se guardan en `%APPDATA%\IAbogados` (origen fijo de Vercel y `preferencias.json`), por lo que la sesión se conserva entre aperturas.
- **Zoom gradual:** `Ctrl` + rueda del ratón, `Ctrl + =`/`+`, `Ctrl + -` y `Ctrl + 0`, o el menú **Ver**; el nivel se guarda en `%APPDATA%\IAbogados\preferencias.json`.
- **Enlaces externos y pagos:** los enlaces fuera de la plataforma (por ejemplo, el checkout de Wompi) se abren en el navegador del sistema.
- **Dictado por voz:** graba y transcribe con Groq Whisper en `/api/v1/ia/dictado` (requiere `GROQ_API_KEY` en Vercel). El texto se agrega mientras hablas al detectar una pausa (~1 s) o cada 6 s como máximo; los silencios no se envían. Si `whisper-large-v3-turbo` agota su cupo diario, se usa automáticamente `whisper-large-v3` como respaldo.
- **Sin conexión:** si la web no responde, la ventana muestra una pantalla para reintentar.
- **Registros:** `%APPDATA%\IAbogados\logs\escritorio.log` (también se abren desde el menú **Ayuda**).
- **Menú Archivo:** incluye «Abrir IAbogados en el navegador» y «Abrir carpeta de datos».
- El instalador no está firmado con certificado de código: Windows SmartScreen puede pedir confirmación («Más información» → «Ejecutar de todas formas»).
- Para apuntar la ventana a otra URL (pruebas), define la variable de entorno `IABOGADOS_URL`.
- Detalles técnicos y solución de problemas en [`electron/LEEME.md`](electron/LEEME.md).

> **Importante:** los instaladores **0.4.8 y anteriores** sí empaquetaban tu `.env.local`. No los compartas y, si ya lo hiciste, rota las claves (`TURSO_AUTH_TOKEN`, `ANTHROPIC_API_KEY`, `JWT_SECRET`, Wompi, Groq, etc.).

---

## 📱 App para Android

IAbogados también se instala en celulares Android como un **APK nativo** que abre la versión publicada de la plataforma (`https://abogado-eight.vercel.app`) en una WebView, con **splash propio y el logo de IAbogados**, guardado de PDF/Word en Descargas, subida de documentos, portapapeles nativo y pantalla de «sin conexión».

```bash
npm run android:build        # genera dist-android/IAbogados-Android-0.4.9.apk (~1 MB)
```

- **Instalar:** copia el APK al celular, ábrelo y acepta «Instalar apps desconocidas». También sirve `adb install -r dist-android/IAbogados-Android-0.4.9.apk`.
- **Requiere internet** y usa la versión web desplegada en Vercel: los cambios locales aparecen en el celular cuando se despliegan a producción.
- El APK está firmado con un keystore propio (`android/keystore/`, ignorado por git). Consérvalo para poder publicar actualizaciones sin desinstalar la app.
- Requisitos para recompilar (JDK 17 y Android SDK 34) y detalles completos en [`android/LEEME.md`](android/LEEME.md).

---

## 🗂️ Estructura

```
db/
  schema.sql               Tablas, índices y búsqueda FTS5
  seed.sql                 Planes, plantillas, prompts, glosario y términos (inactivos hasta revisión)
data/
  sentencias-cc.txt        Lista de sentencias de la Corte Constitucional para cargar
scripts/                   Carga de normas y sentencias, inicialización de la base, códigos beta, reportes
  compilar-android.mjs     Compila y firma el APK de Android sin Gradle (aapt2, javac, d8, apksigner)
electron/
  main.cjs                 Proceso principal de Electron: ventana hacia la web publicada, menú, zoom y descargas
  icon.ico / icon.png      Icono de la app de escritorio
  splash-logo.png          Logo de la pantalla de carga
android/
  app/src/main/            Proyecto Android: MainActivity.java, WebView, splash con logo, recursos e íconos
  LEEME.md                 Instalación, firma, herramientas y limitaciones de la app Android
src/
  app/                     Páginas y API (Next.js)
  app/api/v1/ia/*          Chat, análisis, redacción, revisión y presentación con IA
  lib/agente-juridico.ts   Agente de IA con herramientas sobre la base legal
  lib/verificador-citas.ts Verificación automática de citas
  lib/busqueda-legal.ts    Búsqueda FTS5 de normas y sentencias
  lib/catalogo-normas.ts   Normas reconocidas y sus URL oficiales
  lib/planes.ts            Planes, límites y reinicio mensual (fuente única)
  lib/croma/               Catálogo localizado, proxy de consultas y validación de parámetros
  components/croma/        Interfaz de Consultas con IAbogados (formulario, resultado e historial)
tests/                     Pruebas automáticas y de seguridad
```

---

## ✅ Antes de abrir la app a abogados reales
- [ ] Completar los datos entre corchetes en `/terminos` y `/privacidad` y hacerlos revisar por un abogado.
- [ ] Cargar y revisar al menos las normas de las tres áreas piloto: laboral, administrativo y civil.
- [ ] Revisar uno por uno los **términos procesales** (tabla `terminos_procesales`) y activarlos con `activo = 1, verificado = 1`. Quedaron inactivos porque los heredados tenían errores de artículo y plazo.
- [x] Glosario verificado en todas las areas (pendientes en 0). Revisar las plantillas (marcadas con `verificado = 0`).
- [ ] Probar pagos en el sandbox de Wompi.
- [ ] Crear el banco de preguntas de evaluación (ver `CAMBIOS.md`).

En **[CAMBIOS.md](CAMBIOS.md)** está el detalle de lo que se corrigió y la hoja de ruta.
