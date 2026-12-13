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
4. Si el despliegue falla porque `maxDuration` supera el límite de tu plan, baja el valor en `src/app/api/v1/ia/*/route.ts`.

### 8. Configurar Wompi
- En el panel de Wompi registra la URL de eventos: `https://TU-APP.vercel.app/api/v1/wompi/webhook`
- Haz primero una compra con las **llaves de prueba (sandbox)** y confirma en la tabla `suscripciones` que el plan se activa.
- Revisa en la documentación vigente de Wompi el esquema de firma de eventos y el de firma de integridad del Web Checkout. Están implementados en `src/app/api/v1/wompi/webhook/route.ts` y `src/app/api/v1/suscripcion/crear/route.ts`.

### 9. Códigos beta
```bash
npm run codigos:beta -- --cantidad=20 --dias=90
```
Los códigos se imprimen en pantalla y se guardan en `privado/`, una carpeta que **no** se sube a GitHub.

---

## 🗂️ Estructura

```
db/
  schema.sql               Tablas, índices y búsqueda FTS5
  seed.sql                 Planes, plantillas, prompts, glosario y términos (inactivos hasta revisión)
data/
  sentencias-cc.txt        Lista de sentencias de la Corte Constitucional para cargar
scripts/                   Carga de normas y sentencias, inicialización de la base, códigos beta, reportes
src/
  app/                     Páginas y API (Next.js)
  app/api/v1/ia/*          Chat, análisis, redacción, revisión y presentación con IA
  lib/agente-juridico.ts   Agente de IA con herramientas sobre la base legal
  lib/verificador-citas.ts Verificación automática de citas
  lib/busqueda-legal.ts    Búsqueda FTS5 de normas y sentencias
  lib/catalogo-normas.ts   Normas reconocidas y sus URL oficiales
  lib/planes.ts            Planes, límites y reinicio mensual (fuente única)
tests/                     Pruebas automáticas y de seguridad
```

---

## ✅ Antes de abrir la app a abogados reales
- [ ] Completar los datos entre corchetes en `/terminos` y `/privacidad` y hacerlos revisar por un abogado.
- [ ] Cargar y revisar al menos las normas de las tres áreas piloto: laboral, administrativo y civil.
- [ ] Revisar uno por uno los **términos procesales** (tabla `terminos_procesales`) y activarlos con `activo = 1, verificado = 1`. Quedaron inactivos porque los heredados tenían errores de artículo y plazo.
- [ ] Revisar el glosario y las plantillas (marcados con `verificado = 0`).
- [ ] Probar pagos en el sandbox de Wompi.
- [ ] Crear el banco de preguntas de evaluación (ver `CAMBIOS.md`).

En **[CAMBIOS.md](CAMBIOS.md)** está el detalle de lo que se corrigió y la hoja de ruta.
