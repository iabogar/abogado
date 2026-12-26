"use strict";

/**
 * IAbogados de escritorio (Windows).
 *
 * La app de escritorio es un cliente de la versión web publicada en Vercel:
 *  1. Configura la sesión (micrófono, descargas y enlaces externos).
 *  2. Muestra una pantalla de carga con el logo mientras abre la web.
 *  3. Abre https://abogado-eight.vercel.app en una ventana nativa.
 *
 * Las claves (Turso, Anthropic, Wompi, Groq, etc.) viven solo en el servidor
 * de Vercel: el instalador no incluye .env.local ni secretos de la plataforma.
 */

const { app, BrowserWindow, Menu, dialog, shell, session } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const APP_NAME = "IAbogados";
const APP_URL = (process.env.IABOGADOS_URL || "https://abogado-eight.vercel.app").replace(
  /\/+$/,
  ""
);
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 2;
const ZOOM_PASO = 0.1;

app.setName(APP_NAME);

const ICON_PATH = path.join(__dirname, "icon.png");
const SMOKE = process.env.IABOGADOS_SMOKE === "1";
const SCREENSHOT_PATH = process.env.IABOGADOS_SCREENSHOT || "";

/** @type {BrowserWindow | null} */
let ventanaPrincipal = null;
/** @type {BrowserWindow | null} */
let ventanaCarga = null;
let saliendo = false;
let zoomActual = 1;
let smokeEjecutado = false;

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
    flujoLog = fs.createWriteStream(path.join(dir, "escritorio.log"), { flags: "w" });
  } catch {
    flujoLog = null;
  }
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

function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Pantalla de reintento cuando no hay conexión o la web no responde.
function htmlSinConexion(detalle) {
  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>IAbogados — sin conexión</title>
<style>
  *{box-sizing:border-box}
  html,body{height:100%;margin:0}
  body{display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 30% 20%,#1b3a63 0%,#0b1f3a 55%,#06121f 100%);color:#fff;font-family:"Segoe UI",system-ui,sans-serif}
  .caja{display:flex;flex-direction:column;align-items:center;max-width:520px;padding:32px;text-align:center}
  .logo{display:block;width:140px;height:140px;filter:drop-shadow(0 14px 24px rgba(0,0,0,.45))}
  h1{margin:22px 0 0;font-size:21px;font-weight:700;color:#f7e08a}
  p{margin:12px 0 0;color:#c7d6ea;font-size:14px;line-height:1.55}
  .reintentar{display:inline-block;margin-top:24px;padding:11px 26px;border-radius:12px;background:linear-gradient(180deg,#f2ddb0,#daa520);color:#0b1f3a;font-weight:700;font-size:14px;text-decoration:none;box-shadow:0 8px 20px rgba(0,0,0,.35)}
  .reintentar:hover{filter:brightness(1.06)}
  .detalle{margin-top:16px;color:#7f96b5;font-size:11px;word-break:break-word}
</style></head>
<body><div class="caja">
  <img class="logo" src="${LOGO_SPLASH}" alt="IAbogados" draggable="false">
  <h1>Sin conexión con IAbogados</h1>
  <p>No pudimos cargar la plataforma. Revisa tu conexión a internet y vuelve a intentarlo.</p>
  <a class="reintentar" href="${escaparHtml(APP_URL)}">Reintentar</a>
  <div class="detalle">${escaparHtml(detalle)}</div>
</div></body></html>`;
  return "data:text/html;charset=utf-8," + encodeURIComponent(html);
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
          label: "Abrir IAbogados en el navegador",
          click: () => shell.openExternal(APP_URL),
        },
        { type: "separator" },
        {
          label: "Abrir carpeta de datos",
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
                "La app de escritorio abre la versión publicada de la plataforma en una " +
                "ventana nativa y necesita internet para funcionar.",
              buttons: ["Aceptar"],
            });
          },
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(plantilla));
}

function configurarSesion() {
  try {
    const sesion = session.defaultSession;
    const permisosPermitidos = new Set(["media", "clipboard-sanitized-write"]);
    sesion.setPermissionRequestHandler((_wc, permission, callback) => {
      // Solo se permite el micrófono (dictado) dentro de la app.
      callback(permisosPermitidos.has(permission));
    });
    sesion.setPermissionCheckHandler((_wc, permission) =>
      permisosPermitidos.has(permission)
    );
    sesion.on("will-download", (_event, item) => {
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
}

function mostrarPrincipal() {
  if (ventanaCarga && !ventanaCarga.isDestroyed()) ventanaCarga.close();
  ventanaCarga = null;
  const win = ventanaPrincipal;
  if (win && !win.isDestroyed()) {
    if (!win.isVisible()) win.show();
    win.focus();
  }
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

  const origen = new URL(APP_URL).origin;
  let falloCarga = false;

  win.webContents.on("did-start-navigation", (_evento, url, _enSitio, esPrincipal) => {
    if (esPrincipal && !url.startsWith("data:")) falloCarga = false;
  });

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

  win.once("ready-to-show", mostrarPrincipal);

  win.on("closed", () => {
    ventanaPrincipal = null;
  });

  win.webContents.on("did-finish-load", () => {
    const url = win.webContents.getURL();
    aplicarZoom(zoomActual, { guardar: false });
    if (!url.startsWith("data:") && !falloCarga) {
      registrar(`Ventana lista: ${url} (zoom ${Math.round(zoomActual * 100)}%)`);
    }
    if (SMOKE && !smokeEjecutado) {
      smokeEjecutado = true;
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

  win.webContents.on("did-fail-load", (_evento, codigo, descripcion, url, esPrincipal) => {
    if (!esPrincipal || codigo === -3 || saliendo) return;
    if (url.startsWith("data:")) return;
    falloCarga = true;
    registrar(`Fallo de carga (${codigo} ${descripcion}) en ${url}`);
    if (win.isDestroyed()) return;
    mostrarPrincipal();
    win.loadURL(htmlSinConexion(`${codigo} ${descripcion}`));
  });

  win.loadURL(APP_URL);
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

  configurarSesion();
  ventanaCarga = crearVentanaCarga();

  try {
    registrar(`Abriendo ${APP_URL}`);
    ventanaPrincipal = crearVentanaPrincipal();
  } catch (err) {
    registrar(`No se pudo iniciar: ${err.stack || err.message}`);
    if (ventanaCarga && !ventanaCarga.isDestroyed()) ventanaCarga.close();
    if (!SMOKE) {
      dialog.showErrorBox(
        "IAbogados — error al iniciar",
        `${err.message}\n\nRegistro completo:\n${path.join(
          app.getPath("userData"),
          "logs",
          "escritorio.log"
        )}`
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
});

app.on("window-all-closed", () => {
  app.quit();
});

process.on("uncaughtException", (err) => {
  registrar(`Error no controlado en Electron: ${err.stack || err.message}`);
});
