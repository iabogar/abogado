"use strict";

/**
 * IAbogados de escritorio (Windows).
 *
 * Este proceso principal de Electron:
 *  1. Carga las variables de entorno (.env.local) y las pasa al servidor.
 *  2. Levanta el servidor standalone de Next.js en un puerto local fijo
 *     (para que la sesión guardada en localStorage no se pierda entre
 *     aperturas; el origen http://127.0.0.1:<puerto> debe ser estable).
 *  3. Abre la app en una ventana nativa mientras el servidor arranca.
 *
 * Los datos siguen viviendo en Turso y la IA en Anthropic: la app de
 * escritorio necesita internet para funcionar.
 */

const { app, BrowserWindow, Menu, dialog, shell, session } = require("electron");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");

const APP_NAME = "IAbogados";
const DEFAULT_PORT = 47821;
const MAX_PORT_ATTEMPTS = 25;
const SERVER_TIMEOUT_MS = 60000;
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2;
const ZOOM_PASO = 0.1;

app.setName(APP_NAME);

const ES_PACKAGED = app.isPackaged;

// En desarrollo (`npm run desktop:start`) se usa la copia preparada en
// desktop-build/app. Empaquetada, los recursos viven en resources/app.
const APP_ROOT = ES_PACKAGED
  ? path.join(process.resourcesPath, "app")
  : path.join(__dirname, "..", "desktop-build", "app");

const ICON_PATH = path.join(__dirname, "icon.png");
const SMOKE = process.env.IABOGADOS_SMOKE === "1";
const SCREENSHOT_PATH = process.env.IABOGADOS_SCREENSHOT || "";

/** @type {BrowserWindow | null} */
let ventanaPrincipal = null;
/** @type {BrowserWindow | null} */
let ventanaCarga = null;
/** @type {import("node:child_process").ChildProcess | null} */
let servidor = null;
let servidorDetenido = false;
let urlApp = "";
let saliendo = false;
let zoomActual = 1;

let flujoLog = null;
const ultimasLineas = [];
function registrar(linea) {
  const texto = `[${new Date().toISOString()}] ${linea}`;
  ultimasLineas.push(texto);
  if (ultimasLineas.length > 80) ultimasLineas.shift();
  if (flujoLog) {
    try {
      flujoLog.write(texto + "\n");
    } catch {
      /* si el log falla, la app debe seguir funcionando */
    }
  }
}

function abrirLog() {
  try {
    const dir = path.join(app.getPath("userData"), "logs");
    fs.mkdirSync(dir, { recursive: true });
    flujoLog = fs.createWriteStream(path.join(dir, "servidor.log"), { flags: "w" });
  } catch {
    flujoLog = null;
  }
}

function parsearEnv(texto) {
  const env = {};
  const limpio = texto.replace(/^\uFEFF/, "");
  for (const cruda of limpio.split(/\r?\n/)) {
    const linea = cruda.trim();
    if (!linea || linea.startsWith("#")) continue;
    const m = linea.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let valor = m[2].trim();
    if (
      (valor.startsWith('"') && valor.endsWith('"') && valor.length >= 2) ||
      (valor.startsWith("'") && valor.endsWith("'") && valor.length >= 2)
    ) {
      valor = valor.slice(1, -1);
    } else {
      const comentario = valor.indexOf(" #");
      if (comentario >= 0) valor = valor.slice(0, comentario).trim();
    }
    env[m[1]] = valor.replace(/\\n/g, "\n");
  }
  return env;
}

/**
 * Busca el archivo de configuración. En la app instalada el usuario puede
 * sobrescribir el archivo incluido creando %APPDATA%\IAbogados\.env.local.
 */
function resolverConfiguracion() {
  const candidatos = [];
  const dirUsuario = path.join(app.getPath("userData"), ".env.local");
  if (ES_PACKAGED) {
    candidatos.push({ archivo: dirUsuario, origen: "usuario" });
    candidatos.push({
      archivo: path.join(process.resourcesPath, "env", ".env.local"),
      origen: "incluido",
    });
  } else {
    candidatos.push({ archivo: path.join(__dirname, "..", ".env.local"), origen: "proyecto" });
  }

  for (const c of candidatos) {
    if (fs.existsSync(c.archivo)) {
      try {
        const env = parsearEnv(fs.readFileSync(c.archivo, "utf8"));
        if (env.TURSO_DATABASE_URL && env.TURSO_AUTH_TOKEN && env.JWT_SECRET) {
          return { archivo: c.archivo, origen: c.origen, env };
        }
        registrar(`Configuración ignorada (faltan claves esenciales): ${c.archivo}`);
      } catch (err) {
        registrar(`No se pudo leer ${c.archivo}: ${err.message}`);
      }
    }
  }
  return null;
}

function puertoLibre(puerto) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once("error", () => resolve(false));
    srv.once("listening", () => srv.close(() => resolve(true)));
    srv.listen(puerto, "127.0.0.1");
  });
}

function puertoEfimero() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function elegirPuerto() {
  const preferido = Number.parseInt(process.env.IABOGADOS_PORT || "", 10) || DEFAULT_PORT;
  for (let p = preferido; p < preferido + MAX_PORT_ATTEMPTS && p <= 65535; p++) {
    if (await puertoLibre(p)) return p;
  }
  // Todos los puertos de la ventana están ocupados: el sistema asigna uno libre.
  // (No se puede usar 0: el servidor standalone lo interpreta como 3000).
  return puertoEfimero();
}

function iniciarServidor(puerto, env) {
  const entrada = path.join(APP_ROOT, "server.js");
  const lanzador = path.join(APP_ROOT, "__launcher.cjs");
  if (!fs.existsSync(entrada)) {
    throw new Error(
      `No se encontró el servidor de la app en:\n${entrada}\n\n` +
        (ES_PACKAGED
          ? "Reinstala IAbogados."
          : "Ejecuta primero: npm run desktop:prepare")
    );
  }

  const entorno = {
    ...process.env,
    ...env,
    ELECTRON_RUN_AS_NODE: "1",
    NODE_ENV: "production",
    PORT: String(puerto),
    HOSTNAME: "127.0.0.1",
    NEXT_TELEMETRY_DISABLED: "1",
    IABOGADOS_DESKTOP: "1",
    IABOGADOS_SERVER_ENTRY: entrada,
  };
  // La URL pública configurada (p. ej. para Wompi) no debe apuntar al
  // servidor local salvo que el usuario lo haya puesto a propósito.
  delete entorno.ELECTRON_NO_ATTACH_CONSOLE;

  registrar(`Iniciando servidor en 127.0.0.1:${puerto} (raíz: ${APP_ROOT})`);
  const hijo = spawn(process.execPath, [fs.existsSync(lanzador) ? lanzador : entrada], {
    cwd: APP_ROOT,
    env: entorno,
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });

  hijo.stdout.on("data", (d) => registrar(`[next] ${d.toString().trimEnd()}`));
  hijo.stderr.on("data", (d) => registrar(`[next:err] ${d.toString().trimEnd()}`));
  hijo.on("error", (err) => registrar(`Error del proceso del servidor: ${err.message}`));
  hijo.on("exit", (codigo, senal) => {
    registrar(`Servidor terminó (código=${codigo}, señal=${senal})`);
    servidor = null;
    if (!saliendo && !SMOKE) {
      dialog.showErrorBox(
        "IAbogados",
        "El servidor local de la aplicación se detuvo inesperadamente.\n\n" +
          "Revisa el registro en:\n" +
          path.join(app.getPath("userData"), "logs", "servidor.log")
      );
      app.quit();
    }
  });

  return hijo;
}

function detenerServidor() {
  if (!servidor || servidorDetenido) return;
  servidorDetenido = true;
  const pid = servidor.pid;
  try {
    servidor.kill();
  } catch {
    /* ignorar */
  }
  if (process.platform === "win32" && pid) {
    try {
      spawn("taskkill", ["/pid", String(pid), "/T", "/F"], {
        stdio: "ignore",
        windowsHide: true,
      });
    } catch {
      /* ignorar */
    }
  }
}

function esperarServidor(url, timeoutMs) {
  const limite = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const intentar = () => {
      if (saliendo) return reject(new Error("Aplicación cerrada"));
      if (!servidor) return reject(new Error("El servidor local se detuvo antes de iniciar"));
      const req = http.get(url, { timeout: 3000 }, (res) => {
        res.resume();
        resolve(res.statusCode || 200);
      });
      req.on("error", () => reintentar());
      req.on("timeout", () => {
        req.destroy();
        reintentar();
      });
    };
    const reintentar = () => {
      if (Date.now() > limite) {
        reject(new Error("El servidor local tardó demasiado en responder"));
        return;
      }
      setTimeout(intentar, 400);
    };
    intentar();
  });
}

// Logo del splash (esquinas redondeadas), incrustado en el HTML como data URL
// para que la ventana de carga no dependa de archivos externos.
function cargarLogoDataUrl(ruta, respaldo) {
  for (const archivo of [ruta, respaldo]) {
    try {
      return "data:image/png;base64," + fs.readFileSync(archivo).toString("base64");
    } catch {
      // Se intenta con el siguiente archivo.
    }
  }
  return "";
}

const LOGO_SPLASH = cargarLogoDataUrl(path.join(__dirname, "splash-logo.png"), ICON_PATH);

const HTML_CARGA = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>IAbogados</title>
<style>
  *{box-sizing:border-box}
  html,body{height:100%;margin:0}
  body{display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 30% 20%,#1b3a63 0%,#0b1f3a 55%,#06121f 100%);color:#fff;font-family:"Segoe UI",system-ui,sans-serif;overflow:hidden}
  .caja{display:flex;flex-direction:column;align-items:center;padding:24px 44px 30px;text-align:center;animation:aparecer .5s ease-out both}
  .logo{display:block;width:164px;height:164px;filter:drop-shadow(0 14px 24px rgba(0,0,0,.45))}
  h1{margin:20px 0 0;font-size:17px;font-weight:600;letter-spacing:.04em;color:#f7e08a}
  .barra{width:190px;height:4px;border-radius:99px;background:rgba(255,255,255,.12);margin:24px auto 0;overflow:hidden}
  .barra i{display:block;width:40%;height:100%;border-radius:99px;background:linear-gradient(90deg,#dda632,#f7e08a);animation:correr 1.1s ease-in-out infinite}
  @keyframes correr{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}
  @keyframes aparecer{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  small{display:block;margin-top:13px;color:#b9cbe3;font-size:12px;letter-spacing:.02em}
  .pie{position:absolute;left:0;right:0;bottom:18px;color:#7f96b5;font-size:11px;letter-spacing:.02em;text-align:center}
</style></head>
<body><div class="caja">
  <img class="logo" src="${LOGO_SPLASH}" alt="IAbogados" draggable="false">
  <h1>Experiencia Inteligente en el Derecho</h1>
  <div class="barra"><i></i></div>
  <small>Cargando tu despacho jurídico…</small>
</div>
<div class="pie">IAbogados · Aplicación de escritorio</div>
</body></html>`;

function crearVentanaCarga() {
  const win = new BrowserWindow({
    width: 540,
    height: 400,
    frame: false,
    resizable: false,
    maximizable: false,
    show: false,
    backgroundColor: "#0b1f3a",
    icon: ICON_PATH,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(HTML_CARGA));
  win.once("ready-to-show", () => {
    if (!win.isDestroyed()) win.show();
  });
  return win;
}

function rutaPreferencias() {
  return path.join(app.getPath("userData"), "preferencias.json");
}

function leerPreferencias() {
  try {
    return JSON.parse(fs.readFileSync(rutaPreferencias(), "utf8")) || {};
  } catch {
    return {};
  }
}

function guardarPreferencias(cambios) {
  try {
    const mezcla = { ...leerPreferencias(), ...cambios };
    fs.mkdirSync(path.dirname(rutaPreferencias()), { recursive: true });
    fs.writeFileSync(rutaPreferencias(), JSON.stringify(mezcla, null, 2), "utf8");
  } catch (err) {
    registrar(`No se pudieron guardar las preferencias: ${err.message}`);
  }
}

function redondearZoom(valor) {
  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(valor * 10) / 10));
}

function cargarZoom() {
  const guardado = Number(leerPreferencias().zoom);
  zoomActual = Number.isFinite(guardado) && guardado > 0 ? redondearZoom(guardado) : 1;
}

function mostrarAvisoZoom(win, factor) {
  const porcentaje = Math.round(factor * 100);
  const codigo = `(() => {
    let el = document.getElementById("iabogados-aviso-zoom");
    if (!el) {
      el = document.createElement("div");
      el.id = "iabogados-aviso-zoom";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:2147483647;padding:8px 14px;border-radius:12px;background:rgba(7,24,43,.92);color:#FDE68A;font:600 13px/1 'Segoe UI',system-ui,sans-serif;border:1px solid rgba(228,210,164,.5);box-shadow:0 8px 24px rgba(0,0,0,.35);pointer-events:none;transition:opacity .25s ease;opacity:1";
      document.body.appendChild(el);
    }
    el.textContent = "Zoom " + ${porcentaje} + "%";
    el.style.opacity = "1";
    clearTimeout(window.__iabogadosAvisoZoom);
    window.__iabogadosAvisoZoom = setTimeout(() => { el.style.opacity = "0"; }, 1400);
  })();`;
  win.webContents.executeJavaScript(codigo).catch(() => {});
}

function aplicarZoom(factor, opciones = {}) {
  const nuevo = redondearZoom(factor);
  zoomActual = nuevo;
  const win = ventanaPrincipal;
  if (win && !win.isDestroyed()) {
    try {
      win.webContents.setZoomFactor(nuevo);
    } catch {
      /* ignorar */
    }
    if (opciones.avisar) mostrarAvisoZoom(win, nuevo);
  }
  if (opciones.guardar !== false) guardarPreferencias({ zoom: nuevo });
}

function cambiarZoom(paso) {
  aplicarZoom(zoomActual + paso, { avisar: true });
}

function fijarZoom(factor) {
  aplicarZoom(factor, { avisar: true });
}

function construirMenu() {
  const plantilla = [
    {
      label: "Archivo",
      submenu: [
        {
          label: "Abrir carpeta de configuración",
          click: () => shell.openPath(app.getPath("userData")),
        },
        { type: "separator" },
        { label: "Salir", role: "quit" },
      ],
    },
    {
      label: "Editar",
      submenu: [
        { label: "Deshacer", role: "undo" },
        { label: "Rehacer", role: "redo" },
        { type: "separator" },
        { label: "Cortar", role: "cut" },
        { label: "Copiar", role: "copy" },
        { label: "Pegar", role: "paste" },
        { label: "Seleccionar todo", role: "selectAll" },
      ],
    },
    {
      label: "Ver",
      submenu: [
        { label: "Recargar", role: "reload" },
        ...(process.env.IABOGADOS_DEVTOOLS === "1"
          ? [{ label: "Herramientas de desarrollo", role: "toggleDevTools" }]
          : []),
        { type: "separator" },
        {
          label: "Acercar (Ctrl + +)",
          click: () => cambiarZoom(ZOOM_PASO),
        },
        { label: "Alejar (Ctrl + -)", click: () => cambiarZoom(-ZOOM_PASO) },
        { label: "Tamaño real (Ctrl + 0)", click: () => fijarZoom(1) },
        { type: "separator" },
        { label: "Pantalla completa", role: "togglefullscreen" },
      ],
    },
    {
      label: "Ventana",
      submenu: [
        { label: "Minimizar", role: "minimize" },
        { label: "Cerrar", role: "close" },
      ],
    },
    {
      label: "Ayuda",
      submenu: [
        {
          label: "Abrir carpeta de registros",
          click: () => {
            const dir = path.join(app.getPath("userData"), "logs");
            fs.mkdirSync(dir, { recursive: true });
            shell.openPath(dir);
          },
        },
        { type: "separator" },
        {
          label: "Acerca de IAbogados",
          click: () => {
            dialog.showMessageBox(ventanaPrincipal || undefined, {
              type: "info",
              title: "Acerca de IAbogados",
              message: `IAbogados ${app.getVersion()}`,
              detail:
                "Plataforma jurídica todo en uno para abogados en Colombia.\n\n" +
                "La app de escritorio se conecta a internet para usar la base de datos, " +
                "la IA y el monitoreo judicial.",
              buttons: ["Aceptar"],
            });
          },
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(plantilla));
}

function configurarSesion(origen) {
  try {
    const permiso = session.defaultSession;
    const permisosPermitidos = new Set(["media", "clipboard-sanitized-write"]);
    permiso.setPermissionRequestHandler((_wc, permission, callback) => {
      // Solo se permite el micrófono (dictado) dentro de la app.
      callback(permisosPermitidos.has(permission));
    });
    permiso.setPermissionCheckHandler((_wc, permission) =>
      permisosPermitidos.has(permission)
    );
    permiso.on("will-download", (_event, item) => {
      try {
        const nombre = item.getFilename();
        item.setSaveDialogOptions({
          title: "Guardar documento",
          defaultPath: path.join(app.getPath("documents"), nombre),
        });
      } catch {
        /* si falla, Electron usa su diálogo por defecto */
      }
    });
  } catch (err) {
    registrar(`No se pudo configurar la sesión: ${err.message}`);
  }
  void origen;
}

function crearVentanaPrincipal() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    backgroundColor: "#0b1f3a",
    title: "IAbogados",
    icon: ICON_PATH,
    autoHideMenuBar: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: true,
    },
  });

  const origen = new URL(urlApp).origin;

  // Zoom gradual y persistente: Ctrl + rueda del ratón, Ctrl + '+' / '-' / '0'
  // y el menú Ver. El factor se guarda en preferencias.json (userData).
  win.webContents.on("zoom-changed", (evento, direccion) => {
    evento.preventDefault();
    cambiarZoom(direccion === "in" ? ZOOM_PASO : -ZOOM_PASO);
  });
  win.webContents.on("before-input-event", (evento, entrada) => {
    if (entrada.type !== "keyDown" || !entrada.control || entrada.alt || entrada.meta) return;
    const tecla = entrada.key || "";
    const codigo = entrada.code || "";
    if (tecla === "+" || tecla === "=" || codigo === "NumpadAdd") {
      evento.preventDefault();
      cambiarZoom(ZOOM_PASO);
    } else if (tecla === "-" || tecla === "_" || codigo === "NumpadSubtract") {
      evento.preventDefault();
      cambiarZoom(-ZOOM_PASO);
    } else if (tecla === "0" || codigo === "Numpad0") {
      evento.preventDefault();
      fijarZoom(1);
    }
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(origen)) {
      win.loadURL(url);
    } else if (/^https?:\/\//i.test(url)) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });

  win.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith(origen) && !url.startsWith("data:")) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  win.once("ready-to-show", () => {
    if (ventanaCarga && !ventanaCarga.isDestroyed()) ventanaCarga.close();
    ventanaCarga = null;
    win.show();
    win.focus();
  });

  win.on("closed", () => {
    ventanaPrincipal = null;
  });

  win.webContents.on("did-finish-load", () => {
    aplicarZoom(zoomActual, { guardar: false });
    registrar(`Ventana lista: ${win.webContents.getURL()} (zoom ${Math.round(zoomActual * 100)}%)`);
    if (SMOKE) {
      const espera = SCREENSHOT_PATH ? 3500 : 1500;
      setTimeout(async () => {
        try {
          if (SCREENSHOT_PATH) {
            const imagen = await win.webContents.capturePage();
            fs.mkdirSync(path.dirname(SCREENSHOT_PATH), { recursive: true });
            fs.writeFileSync(SCREENSHOT_PATH, imagen.toPNG());
          }
          console.log(
            "SMOKE_OK " +
              JSON.stringify({
                url: win.webContents.getURL(),
                title: win.getTitle(),
                screenshot: SCREENSHOT_PATH || null,
              })
          );
        } catch (err) {
          console.error("SMOKE_ERROR " + err.message);
        } finally {
          saliendo = true;
          app.quit();
        }
      }, espera);
    }
  });

  win.webContents.on("did-fail-load", (_e, code, desc, url) => {
    registrar(`Fallo de carga (${code} ${desc}) en ${url}`);
  });

  win.loadURL(urlApp);
  return win;
}

async function iniciar() {
  abrirLog();
  cargarZoom();
  construirMenu();

  // Solapamiento de pruebas: permite abrir dos instancias solo si se pide.
  if (!SMOKE && !app.requestSingleInstanceLock()) {
    app.quit();
    return;
  }
  app.on("second-instance", () => {
    if (ventanaPrincipal) {
      if (ventanaPrincipal.isMinimized()) ventanaPrincipal.restore();
      ventanaPrincipal.show();
      ventanaPrincipal.focus();
    }
  });

  const config = resolverConfiguracion();
  if (!config) {
    dialog.showErrorBox(
      "IAbogados — falta configuración",
      "No se encontró un archivo .env.local con las claves de la app " +
        "(TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, JWT_SECRET, ANTHROPIC_API_KEY, etc.).\n\n" +
        (ES_PACKAGED
          ? `Coloca el archivo en:\n${path.join(app.getPath("userData"), ".env.local")}\n\ny vuelve a abrir IAbogados.`
          : "Ejecuta la app desde la carpeta del proyecto o crea el archivo .env.local.")
    );
    app.quit();
    return;
  }
  registrar(`Configuración cargada (${config.origen}): ${config.archivo}`);

  ventanaCarga = crearVentanaCarga();

  try {
    const puerto = await elegirPuerto();
    urlApp = `http://127.0.0.1:${puerto}`;
    servidor = iniciarServidor(puerto, config.env);
    configurarSesion(urlApp);
    await esperarServidor(`${urlApp}/login`, SERVER_TIMEOUT_MS);
    registrar(`Servidor listo en ${urlApp}`);
    ventanaPrincipal = crearVentanaPrincipal();
  } catch (err) {
    registrar(`No se pudo iniciar: ${err.stack || err.message}`);
    if (ventanaCarga && !ventanaCarga.isDestroyed()) ventanaCarga.close();
    if (!SMOKE) {
      dialog.showErrorBox(
        "IAbogados — error al iniciar",
        `${err.message}\n\nÚltimas líneas del registro:\n${ultimasLineas.slice(-8).join("\n")}\n\n` +
          `Registro completo:\n${path.join(app.getPath("userData"), "logs", "servidor.log")}`
      );
    } else {
      console.error("SMOKE_ERROR " + err.message);
    }
    saliendo = true;
    app.quit();
  }
}

app.whenReady().then(iniciar);

app.on("before-quit", () => {
  saliendo = true;
  detenerServidor();
});

app.on("window-all-closed", () => {
  app.quit();
});

process.on("uncaughtException", (err) => {
  registrar(`Error no controlado en Electron: ${err.stack || err.message}`);
});
