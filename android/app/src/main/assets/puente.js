(function () {
  if (window.__iabogadosPuente) return;
  window.__iabogadosPuente = true;

  var nativo = window.IAbogadosAndroid;
  if (!nativo) return;

  // 1. Documentos generados en el navegador (PDF, Word, TXT...).
  //    Los exportadores crean un enlace con URL blob y lo pulsan con .click()
  //    o con dispatchEvent (file-saver). Lo interceptamos, leemos el archivo y
  //    lo guardamos en Descargas con Android.
  function esDescargaBlob(a) {
    if (!a || !a.getAttribute) return false;
    var href = a.getAttribute("href") || a.href || "";
    var descarga = a.hasAttribute("download") || a.download;
    return descarga && href.indexOf("blob:") === 0;
  }

  function guardarBlob(href, nombre) {
    fetch(href)
      .then(function (r) {
        return r.blob();
      })
      .then(function (blob) {
        var lector = new FileReader();
        lector.onloadend = function () {
          var data = String(lector.result || "");
          var coma = data.indexOf(",");
          window.IAbogadosAndroid.guardarArchivo(
            nombre || "documento",
            blob.type || "application/octet-stream",
            coma >= 0 ? data.substring(coma + 1) : data
          );
        };
        lector.readAsDataURL(blob);
      })
      .catch(function () {
        /* si falla la lectura no se puede guardar; se ignora */
      });
  }

  // Captura los clics (reales o sintéticos) antes de que lleguen al enlace.
  document.addEventListener(
    "click",
    function (e) {
      var objetivo = e.target;
      var a = objetivo && objetivo.closest ? objetivo.closest("a") : null;
      if (!esDescargaBlob(a)) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      guardarBlob(a.href, a.download || "documento");
    },
    true
  );

  // Enlaces que no están pegados al documento: a.click() no llega a document.
  var clickOriginal = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (esDescargaBlob(this) && this.isConnected === false) {
      guardarBlob(this.href, this.download || "documento");
      return;
    }
    return clickOriginal.apply(this, arguments);
  };

  // 2. Copiar al portapapeles con el portapapeles nativo de Android.
  try {
    var prototipo = window.Clipboard && window.Clipboard.prototype;
    var copiarNativo = function (texto) {
      try {
        window.IAbogadosAndroid.copiar(String(texto));
        return Promise.resolve();
      } catch (e) {
        return Promise.reject(e);
      }
    };
    if (prototipo && prototipo.writeText) {
      Object.defineProperty(prototipo, "writeText", {
        configurable: true,
        value: copiarNativo,
      });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText = copiarNativo;
    }
  } catch (e) {
    /* sin cambios */
  }
})();
