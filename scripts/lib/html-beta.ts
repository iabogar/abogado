import fs from "fs";
import path from "path";

export type PlanBeta = "pro" | "premium";

export interface CodigoGenerado {
  codigo: string;
  plan: PlanBeta;
  dias: number;
  usos: number;
}

export interface OpcionesHtmlBeta {
  fecha: string;
  usos: number;
}

function escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function logoDataUri(): string {
  try {
    const archivo = path.join(process.cwd(), "electron", "icon.png");
    if (fs.existsSync(archivo)) {
      return `data:image/png;base64,${fs.readFileSync(archivo).toString("base64")}`;
    }
  } catch {
    // Sin logo si no se puede leer
  }
  return "";
}

export function generarHtmlBeta(codigos: CodigoGenerado[], opciones: OpcionesHtmlBeta): string {
  const pro = codigos.filter((c) => c.plan === "pro");
  const premium = codigos.filter((c) => c.plan === "premium");
  const diasPro = pro[0]?.dias ?? 30;
  const diasPremium = premium[0]?.dias ?? 45;
  const datos = JSON.stringify(
    codigos.map((c) => ({
      codigo: c.codigo,
      plan: c.plan,
      dias: c.dias,
      usos: c.usos,
    }))
  ).replace(/</g, "\\u003c");
  const logo = logoDataUri();

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>IAbogados · Códigos beta ${escaparHtml(opciones.fecha)}</title>
<style>
  :root {
    --azul: #07182B;
    --azul-2: #0D2540;
    --dorado: #DAA520;
    --dorado-claro: #E4D2A4;
    --texto: #EEF3F8;
    --tenue: #9FB3C8;
    --pro: #3B82F6;
    --premium: #8B5CF6;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    min-height: 100vh;
    font-family: "Segoe UI", system-ui, -apple-system, Arial, sans-serif;
    color: var(--texto);
    background:
      radial-gradient(circle at 15% 0%, rgba(218,165,32,.16), transparent 35%),
      radial-gradient(circle at 85% 10%, rgba(59,130,246,.18), transparent 38%),
      linear-gradient(160deg, #04101D 0%, var(--azul) 45%, var(--azul-2) 100%);
  }
  .contenedor { max-width: 1180px; margin: 0 auto; padding: 30px 22px 60px; }
  header { text-align: center; margin-bottom: 24px; }
  .logo {
    width: 112px;
    height: 112px;
    object-fit: contain;
    display: block;
    margin: 0 auto 10px;
    filter: drop-shadow(0 8px 22px rgba(0,0,0,.55)) drop-shadow(0 0 18px rgba(218,165,32,.28));
  }
  .marca {
    font-size: 13px;
    letter-spacing: .32em;
    text-transform: uppercase;
    color: var(--dorado-claro);
    font-weight: 700;
  }
  h1 {
    margin: 8px 0 6px;
    font-size: clamp(28px, 4vw, 42px);
    line-height: 1.1;
    background: linear-gradient(180deg, #FFF6DC 0%, var(--dorado) 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .subtitulo { color: var(--tenue); font-size: 15px; margin: 0; }
  .resumen {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin: 20px 0 8px;
  }
  .chip {
    padding: 8px 14px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
    border: 1px solid rgba(255,255,255,.16);
    background: rgba(255,255,255,.06);
  }
  .chip.pro { border-color: rgba(59,130,246,.55); color: #BFD8FF; }
  .chip.premium { border-color: rgba(139,92,246,.6); color: #DCCBFF; }
  .chip.usados { border-color: rgba(218,165,32,.45); color: var(--dorado-claro); }
  .aviso {
    margin: 20px auto 0;
    max-width: 920px;
    padding: 13px 16px;
    border-radius: 14px;
    border: 1px solid rgba(218,165,32,.35);
    background: rgba(218,165,32,.09);
    color: var(--dorado-claro);
    font-size: 13px;
    line-height: 1.55;
    text-align: center;
  }
  .herramientas {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
    justify-content: center;
    margin: 24px 0 8px;
  }
  input[type="search"] {
    flex: 1 1 260px;
    max-width: 380px;
    padding: 11px 14px;
    border-radius: 12px;
    border: 1px solid rgba(255,255,255,.2);
    background: rgba(255,255,255,.07);
    color: var(--texto);
    font-size: 14px;
    outline: none;
  }
  input[type="search"]::placeholder { color: rgba(255,255,255,.4); }
  input[type="search"]:focus { border-color: var(--dorado); }
  .filtros { display: flex; gap: 6px; flex-wrap: wrap; }
  button {
    cursor: pointer;
    font-family: inherit;
    border: 1px solid rgba(255,255,255,.18);
    background: rgba(255,255,255,.07);
    color: var(--texto);
    padding: 10px 14px;
    border-radius: 11px;
    font-size: 13px;
    font-weight: 600;
    transition: all .15s ease;
  }
  button:hover { background: rgba(255,255,255,.14); }
  button.activo {
    color: #07182B;
    border-color: transparent;
    background: linear-gradient(180deg, var(--dorado-claro) 0%, var(--dorado) 100%);
  }
  button.accion { color: var(--dorado-claro); border-color: rgba(218,165,32,.4); }
  .seccion { margin-top: 34px; }
  .seccion-cabecera {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0 0 14px;
    padding-bottom: 10px;
    border-bottom: 1px solid rgba(255,255,255,.12);
  }
  .seccion-cabecera h2 { margin: 0; font-size: 20px; }
  .punto { width: 11px; height: 11px; border-radius: 50%; box-shadow: 0 0 14px currentColor; }
  .punto.pro { background: var(--pro); color: var(--pro); }
  .punto.premium { background: var(--premium); color: var(--premium); }
  .seccion-cabecera .cuenta { margin-left: auto; color: var(--tenue); font-size: 13px; text-align: right; }
  .rejilla {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 12px;
  }
  .tarjeta {
    position: relative;
    padding: 13px 14px;
    border-radius: 14px;
    border: 1px solid rgba(255,255,255,.12);
    background: linear-gradient(160deg, rgba(255,255,255,.085), rgba(255,255,255,.035));
    backdrop-filter: blur(8px);
    overflow: hidden;
    transition: opacity .18s ease, filter .18s ease, border-color .18s ease;
  }
  .tarjeta::before {
    content: "";
    position: absolute;
    inset: 0 auto 0 0;
    width: 3px;
    background: var(--pro);
  }
  .tarjeta.premium::before { background: var(--premium); }
  .tarjeta .fila {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }
  .tarjeta .numero { font-size: 11px; color: var(--tenue); letter-spacing: .08em; }
  .tarjeta .etiqueta {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: .1em;
    padding: 3px 7px;
    border-radius: 999px;
    background: rgba(59,130,246,.2);
    color: #BFD8FF;
  }
  .tarjeta.premium .etiqueta { background: rgba(139,92,246,.22); color: #DCCBFF; }
  .tarjeta .codigo {
    text-align: center;
    font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
    font-size: 17px;
    font-weight: 800;
    letter-spacing: .06em;
    color: #FFFFFF;
    padding: 7px 0 4px;
    user-select: all;
  }
  .tarjeta .pie {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 9px;
  }
  .tarjeta .marca-usado {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 700;
    color: var(--tenue);
    cursor: pointer;
    padding: 6px 9px;
    border-radius: 10px;
    border: 1px solid rgba(255,255,255,.14);
    background: rgba(255,255,255,.05);
    user-select: none;
    white-space: nowrap;
  }
  .tarjeta .marca-usado:hover { color: var(--texto); }
  .tarjeta .marca-usado input {
    width: 15px;
    height: 15px;
    accent-color: var(--dorado);
    cursor: pointer;
    margin: 0;
  }
  .tarjeta .copiar {
    flex: 1;
    padding: 7px 10px;
    font-size: 12px;
    color: var(--tenue);
  }
  .tarjeta .copiar:hover { color: var(--dorado-claro); border-color: rgba(218,165,32,.45); }
  .tarjeta.usado {
    opacity: .58;
    filter: saturate(.55);
    border-color: rgba(218,165,32,.3);
  }
  .tarjeta.usado .codigo { text-decoration: line-through; text-decoration-thickness: 1px; }
  .tarjeta.usado .marca-usado {
    color: var(--dorado-claro);
    border-color: rgba(218,165,32,.5);
    background: rgba(218,165,32,.14);
  }
  .vacio { color: var(--tenue); text-align: center; padding: 30px 0; }
  footer {
    margin-top: 44px;
    text-align: center;
    color: rgba(159,179,200,.65);
    font-size: 12px;
    line-height: 1.7;
  }
  .toast {
    position: fixed;
    left: 50%;
    bottom: 26px;
    transform: translateX(-50%) translateY(80px);
    padding: 11px 18px;
    border-radius: 12px;
    background: #0D2540;
    border: 1px solid rgba(218,165,32,.55);
    color: var(--dorado-claro);
    font-size: 13px;
    font-weight: 700;
    opacity: 0;
    transition: all .22s ease;
    pointer-events: none;
    box-shadow: 0 12px 30px rgba(0,0,0,.4);
    z-index: 10;
  }
  .toast.visible { opacity: 1; transform: translateX(-50%) translateY(0); }
  @media print {
    body { background: #FFFFFF; color: #111827; }
    .contenedor { max-width: none; padding: 10mm; }
    .logo { width: 74px; height: 74px; filter: none; }
    h1 { color: #111827; background: none; -webkit-text-fill-color: #111827; }
    .marca, .subtitulo, .resumen .chip, .aviso, .seccion-cabecera .cuenta, footer { color: #374151; }
    .aviso { border-color: #DAA520; background: #FFFBEB; }
    .herramientas, .tarjeta .copiar, .tarjeta .marca-usado input, .toast { display: none !important; }
    .rejilla { grid-template-columns: repeat(2, 1fr); gap: 5mm; }
    .tarjeta { break-inside: avoid; background: #FFFFFF; border: 1px solid #D1D5DB; color: #111827; opacity: 1; filter: none; }
    .tarjeta.usado { background: #F3F4F6; opacity: 1; }
    .tarjeta .codigo { color: #111827; }
    .tarjeta.usado .codigo { text-decoration: line-through; }
    .tarjeta .numero { color: #4B5563; }
    .tarjeta .etiqueta { color: #111827; background: #E5E7EB; }
    .seccion { break-inside: auto; }
    .seccion-cabecera h2 { color: #111827; }
  }
</style>
</head>
<body>
  <div class="contenedor">
    <header>
      ${logo ? `<img class="logo" src="${logo}" alt="Logo de IAbogados" />` : ""}
      <div class="marca">IAbogados</div>
      <h1>Códigos beta de acceso</h1>
      <p class="subtitulo">Lote generado el ${escaparHtml(opciones.fecha)} · ${opciones.usos} uso${opciones.usos === 1 ? "" : "s"} por código</p>
      <div class="resumen">
        <span class="chip">Total: ${codigos.length} códigos</span>
        <span class="chip pro">Plan PRO: ${pro.length} · ${diasPro} días</span>
        <span class="chip premium">Plan PREMIUM: ${premium.length} · ${diasPremium} días</span>
        <span class="chip usados">Usados: <strong id="contador-usados">0</strong> / ${codigos.length}</span>
      </div>
      <div class="aviso">
        🔒 <strong>Uso interno.</strong> Cada código es de un solo uso y otorga su plan durante los días indicados, contados desde el canje.
        El usuario lo ingresa en la sección «Canjear código beta» al iniciar sesión o al registrarse. No publiques esta lista.
      </div>
    </header>

    <div class="herramientas">
      <input id="buscar" type="search" placeholder="Buscar código…" autocomplete="off" aria-label="Buscar código" />
      <div class="filtros" role="group" aria-label="Filtrar por plan">
        <button type="button" class="activo" data-filtro="todos">Todos (${codigos.length})</button>
        <button type="button" data-filtro="pro">PRO (${pro.length})</button>
        <button type="button" data-filtro="premium">PREMIUM (${premium.length})</button>
      </div>
      <button type="button" class="accion" id="copiar-visibles">Copiar visibles</button>
      <button type="button" class="accion" id="imprimir">Imprimir</button>
    </div>

    <main id="listado"></main>

    <footer>
      IAbogados · Documento privado generado automáticamente.<br />
      Guardado en <code>privado/</code> (no se sube al repositorio). Las marcas de «Usado» se guardan en este navegador.
    </footer>
  </div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
(function () {
  const CODIGOS = ${datos};
  const CLAVE_USADOS = "iabogados-beta-usados-v1";
  const listado = document.getElementById("listado");
  const buscar = document.getElementById("buscar");
  const toast = document.getElementById("toast");
  const contadorUsados = document.getElementById("contador-usados");
  let filtro = "todos";
  let temporizadorToast = null;
  let usados = leerUsados();

  function leerUsados() {
    try {
      const dato = JSON.parse(localStorage.getItem(CLAVE_USADOS) || "{}");
      return dato && typeof dato === "object" ? dato : {};
    } catch (e) {
      return {};
    }
  }

  function guardarUsados() {
    try { localStorage.setItem(CLAVE_USADOS, JSON.stringify(usados)); } catch (e) {}
  }

  function estaUsado(codigo) { return usados[codigo] === true; }

  function actualizarContador() {
    const total = CODIGOS.filter(function (c) { return estaUsado(c.codigo); }).length;
    if (contadorUsados) contadorUsados.textContent = String(total);
  }

  function mostrarToast(texto) {
    toast.textContent = texto;
    toast.classList.add("visible");
    clearTimeout(temporizadorToast);
    temporizadorToast = setTimeout(function () { toast.classList.remove("visible"); }, 2200);
  }

  function copiar(texto, mensaje) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).then(function () { mostrarToast(mensaje); }).catch(function () { respaldoCopiar(texto, mensaje); });
    } else {
      respaldoCopiar(texto, mensaje);
    }
  }

  function respaldoCopiar(texto, mensaje) {
    const area = document.createElement("textarea");
    area.value = texto;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); mostrarToast(mensaje); } catch (e) { mostrarToast("No se pudo copiar"); }
    document.body.removeChild(area);
  }

  const numeros = {};
  let nPro = 0;
  let nPremium = 0;
  CODIGOS.forEach(function (c) {
    numeros[c.codigo] = c.plan === "pro" ? ++nPro : ++nPremium;
  });

  function visibles() {
    const q = buscar.value.trim().toUpperCase();
    return CODIGOS.filter(function (c) {
      if (filtro !== "todos" && c.plan !== filtro) return false;
      if (q && c.codigo.toUpperCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function pintar() {
    const lista = visibles();
    const planes = [
      { id: "pro", nombre: "Plan PRO", dias: ${diasPro} },
      { id: "premium", nombre: "Plan PREMIUM", dias: ${diasPremium} }
    ];
    let html = "";
    planes.forEach(function (p) {
      if (filtro !== "todos" && filtro !== p.id) return;
      const delPlan = lista.filter(function (c) { return c.plan === p.id; });
      if (!delPlan.length) return;
      const totalPlan = CODIGOS.filter(function (c) { return c.plan === p.id; }).length;
      html += '<section class="seccion"><div class="seccion-cabecera"><span class="punto ' + p.id + '"></span><h2>' + p.nombre + '</h2><span class="cuenta">' + delPlan.length + ' visible' + (delPlan.length === 1 ? "" : "s") + ' de ' + totalPlan + ' · ' + p.dias + ' días</span></div><div class="rejilla">';
      delPlan.forEach(function (c) {
        const usado = estaUsado(c.codigo);
        const etiqueta = p.id === "pro" ? "PRO" : "PREMIUM";
        const numero = String(numeros[c.codigo]).padStart(2, "0");
        html += '<article class="tarjeta ' + p.id + (usado ? " usado" : "") + '" data-codigo="' + c.codigo + '">' +
          '<div class="fila"><span class="numero">#' + numero + ' · ' + c.dias + ' días</span><span class="etiqueta">' + etiqueta + '</span></div>' +
          '<div class="codigo">' + c.codigo + '</div>' +
          '<div class="pie">' +
            '<label class="marca-usado" title="Marcar como usado"><input type="checkbox" class="check-usado" data-codigo="' + c.codigo + '"' + (usado ? " checked" : "") + ' /><span>Usado</span></label>' +
            '<button type="button" class="copiar" data-codigo="' + c.codigo + '">Copiar código</button>' +
          '</div>' +
          '</article>';
      });
      html += '</div></section>';
    });
    if (!html) html = '<div class="vacio">No hay códigos que coincidan con la búsqueda.</div>';
    listado.innerHTML = html;

    listado.querySelectorAll(".check-usado").forEach(function (check) {
      check.addEventListener("change", function () {
        const codigo = check.getAttribute("data-codigo");
        marcarUsado(codigo, check.checked);
      });
    });

    listado.querySelectorAll(".copiar").forEach(function (boton) {
      boton.addEventListener("click", function () {
        const codigo = boton.getAttribute("data-codigo");
        const yaEstaba = estaUsado(codigo);
        copiar(codigo, yaEstaba ? "Código copiado (ya estaba marcado como usado)" : "Código copiado y marcado como usado");
        if (!yaEstaba) marcarUsado(codigo, true);
      });
    });
  }

  function marcarUsado(codigo, usado) {
    if (usado) usados[codigo] = true;
    else delete usados[codigo];
    guardarUsados();
    const tarjeta = listado.querySelector('.tarjeta[data-codigo="' + codigo + '"]');
    if (tarjeta) {
      tarjeta.classList.toggle("usado", usado);
      const check = tarjeta.querySelector(".check-usado");
      if (check) check.checked = usado;
    }
    actualizarContador();
  }

  document.querySelectorAll("[data-filtro]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      filtro = boton.getAttribute("data-filtro");
      document.querySelectorAll("[data-filtro]").forEach(function (b) { b.classList.toggle("activo", b === boton); });
      pintar();
    });
  });

  buscar.addEventListener("input", pintar);
  document.getElementById("copiar-visibles").addEventListener("click", function () {
    const lista = visibles();
    if (!lista.length) { mostrarToast("No hay códigos visibles"); return; }
    copiar(lista.map(function (c) { return c.codigo; }).join("\\n"), lista.length + " códigos copiados (sin marcar)");
  });
  document.getElementById("imprimir").addEventListener("click", function () { window.print(); });

  pintar();
  actualizarContador();
})();
</script>
</body>
</html>
`;
}
