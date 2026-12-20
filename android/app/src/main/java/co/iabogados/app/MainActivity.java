package co.iabogados.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.net.http.SslError;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.SslErrorHandler;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * IAbogados para Android.
 *
 * La app abre la versión web de IAbogados (https://abogado-eight.vercel.app)
 * en una WebView con su splash y el logo de IAbogados. Añade lo necesario
 * para que se comporte como una app nativa: guardar PDF/Word en Descargas,
 * copiar al portapapeles, subir documentos, abrir enlaces externos en el
 * navegador, botón atrás y pantalla de error sin conexión.
 */
public class MainActivity extends Activity {

    private static final String APP_URL = "https://abogado-eight.vercel.app/";
    private static final String APP_HOST = "abogado-eight.vercel.app";
    private static final String VERSION_NAME = "0.2.0";

    private static final int REQ_FILE = 4101;
    private static final int REQ_AUDIO = 4102;
    private static final int REQ_STORAGE = 4103;
    private static final long SPLASH_MIN_MS = 1300;
    private static final long CARGA_MAX_MS = 45000;

    private WebView webView;
    private View splashView;
    private View errorView;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private ValueCallback<Uri[]> filePathCallback;
    private PermissionRequest pendingAudioRequest;
    private PendingSave pendingSave;

    private long splashStart;
    private boolean splashHidden = false;
    private boolean errorVisible = false;
    private long lastBackPress = 0;

    private static class PendingSave {
        String nombre;
        String mime;
        byte[] datos;
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setTheme(R.style.AppTheme);
        Window ventana = getWindow();
        ventana.setStatusBarColor(getColor(R.color.navy));
        ventana.setNavigationBarColor(getColor(R.color.navy));
        setContentView(R.layout.activity_main);

        splashView = findViewById(R.id.splash);
        errorView = findViewById(R.id.error);
        webView = findViewById(R.id.webview);
        splashStart = SystemClock.uptimeMillis();

        findViewById(R.id.retry).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                reintentar();
            }
        });

        configurarWebView();
        cargarInicio();
    }

    private final Runnable tiempoAgotado = new Runnable() {
        @Override
        public void run() {
            if (!splashHidden && !errorVisible) {
                mostrarError();
            }
        }
    };

    private void cargarInicio() {
        handler.removeCallbacks(tiempoAgotado);
        handler.postDelayed(tiempoAgotado, CARGA_MAX_MS);
        webView.loadUrl(APP_URL);
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void configurarWebView() {
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true);
        }

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            try {
                s.setAlgorithmicDarkeningAllowed(false);
            } catch (Throwable ignored) {
                // Versiones del sistema con WebView antiguo: se ignora.
            }
        }
        s.setUserAgentString(s.getUserAgentString() + " IAbogadosAndroid/" + VERSION_NAME);

        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, false);

        webView.setBackgroundColor(getColor(R.color.navy));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.addJavascriptInterface(new PuenteNativo(), "IAbogadosAndroid");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return manejarUrl(request.getUrl());
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (url != null && !url.startsWith("about:")) {
                    inyectarPuente(view);
                    ocultarSplash();
                }
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request != null && request.isForMainFrame()) {
                    mostrarError();
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse response) {
                if (request != null && request.isForMainFrame() && response != null && response.getStatusCode() >= 500) {
                    mostrarError();
                }
            }

            @Override
            public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
                handler.cancel();
                mostrarError();
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                try {
                    Intent intent = params.createIntent();
                    if (intent == null) {
                        intent = new Intent(Intent.ACTION_GET_CONTENT);
                        intent.addCategory(Intent.CATEGORY_OPENABLE);
                        intent.setType("*/*");
                    }
                    startActivityForResult(Intent.createChooser(intent, getString(R.string.elegir_archivo)), REQ_FILE);
                } catch (Exception e) {
                    filePathCallback = null;
                    callback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "No se pudo abrir el selector de archivos", Toast.LENGTH_SHORT).show();
                }
                return true;
            }

            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        List<String> recursos = new ArrayList<>();
                        if (request.getResources() != null) {
                            for (String r : request.getResources()) {
                                if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) {
                                    recursos.add(r);
                                }
                            }
                        }
                        if (recursos.isEmpty()) {
                            request.deny();
                            return;
                        }
                        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                            request.grant(recursos.toArray(new String[0]));
                        } else {
                            pendingAudioRequest = request;
                            requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_AUDIO);
                        }
                    }
                });
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                callback.invoke(origin, false, false);
            }
        });

        webView.setDownloadListener((url, userAgent, contentDisposition, mimetype, contentLength) -> {
            if (url == null || url.startsWith("blob:")) return;
            if (!url.startsWith("http://") && !url.startsWith("https://")) return;
            try {
                String nombre = URLUtil.guessFileName(url, contentDisposition, mimetype);
                if (nombre == null || nombre.trim().isEmpty()) nombre = "documento";
                DownloadManager.Request req = new DownloadManager.Request(Uri.parse(url));
                req.addRequestHeader("User-Agent", userAgent);
                if (mimetype != null) req.setMimeType(mimetype);
                req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                req.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, "IAbogados/" + nombre);
                DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
                if (dm != null) {
                    dm.enqueue(req);
                    Toast.makeText(this, "Descargando " + nombre + "…", Toast.LENGTH_SHORT).show();
                }
            } catch (Exception e) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                } catch (Exception ignored) {
                    // sin navegador disponible
                }
            }
        });
    }

    /** Devuelve true si la URL se abre fuera de la WebView. */
    private boolean manejarUrl(Uri uri) {
        if (uri == null) return true;
        String scheme = uri.getScheme();
        String host = uri.getHost();
        if (host != null && host.equalsIgnoreCase(APP_HOST)
                && ("https".equalsIgnoreCase(scheme) || "http".equalsIgnoreCase(scheme))) {
            return false;
        }
        if ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)
                || "mailto".equalsIgnoreCase(scheme) || "tel".equalsIgnoreCase(scheme)) {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, uri);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (ActivityNotFoundException e) {
                Toast.makeText(this, "No se encontró una app para abrir ese enlace", Toast.LENGTH_SHORT).show();
            }
        }
        return true;
    }

    private String leerAsset(String nombre) {
        try (InputStream is = getAssets().open(nombre)) {
            ByteArrayOutputStream salida = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = is.read(buf)) >= 0) {
                salida.write(buf, 0, n);
            }
            return new String(salida.toByteArray(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return null;
        }
    }

    private void inyectarPuente(WebView view) {
        if (view == null) return;
        String js = leerAsset("puente.js");
        if (js != null && !js.isEmpty()) {
            view.evaluateJavascript(js, null);
        }
    }

    // ---------------------------------------------------------------- Splash

    private void ocultarSplash() {
        if (splashHidden) return;
        long transcurrido = SystemClock.uptimeMillis() - splashStart;
        long espera = Math.max(0, SPLASH_MIN_MS - transcurrido);
        handler.postDelayed(() -> {
            if (isFinishing() || isDestroyed() || errorVisible || splashHidden) return;
            splashHidden = true;
            handler.removeCallbacks(tiempoAgotado);
            webView.setVisibility(View.VISIBLE);
            splashView.animate().alpha(0f).setDuration(320).withEndAction(() -> {
                splashView.setVisibility(View.GONE);
                splashView.setAlpha(1f);
            }).start();
        }, espera);
    }

    private void mostrarError() {
        handler.post(() -> {
            if (isFinishing() || isDestroyed()) return;
            errorVisible = true;
            splashHidden = true;
            handler.removeCallbacks(tiempoAgotado);
            splashView.animate().cancel();
            splashView.setAlpha(1f);
            splashView.setVisibility(View.GONE);
            webView.setVisibility(View.INVISIBLE);
            errorView.setVisibility(View.VISIBLE);
            errorView.setAlpha(0f);
            errorView.animate().alpha(1f).setDuration(250).start();
        });
    }

    private void reintentar() {
        errorVisible = false;
        errorView.setVisibility(View.GONE);
        splashHidden = false;
        splashStart = SystemClock.uptimeMillis();
        splashView.setAlpha(1f);
        splashView.setVisibility(View.VISIBLE);
        webView.setVisibility(View.INVISIBLE);
        handler.removeCallbacks(tiempoAgotado);
        handler.postDelayed(tiempoAgotado, CARGA_MAX_MS);
        String actual = webView.getUrl();
        if (actual == null || actual.startsWith("about:")) {
            webView.loadUrl(APP_URL);
        } else {
            webView.reload();
        }
    }

    // ------------------------------------------------- Navegador y permisos

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == REQ_FILE) {
            if (filePathCallback == null) return;
            Uri[] resultado = null;
            if (resultCode == Activity.RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    int n = data.getClipData().getItemCount();
                    List<Uri> uris = new ArrayList<>();
                    for (int i = 0; i < n; i++) {
                        Uri u = data.getClipData().getItemAt(i).getUri();
                        if (u != null) uris.add(u);
                    }
                    if (!uris.isEmpty()) resultado = uris.toArray(new Uri[0]);
                } else if (data.getData() != null) {
                    resultado = new Uri[]{data.getData()};
                }
            }
            filePathCallback.onReceiveValue(resultado);
            filePathCallback = null;
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        boolean concedido = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
        if (requestCode == REQ_AUDIO) {
            PermissionRequest req = pendingAudioRequest;
            pendingAudioRequest = null;
            if (req != null) {
                if (concedido) req.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else req.deny();
            }
        } else if (requestCode == REQ_STORAGE) {
            PendingSave p = pendingSave;
            pendingSave = null;
            if (p != null) {
                if (concedido) escribirEnDescargasPublicas(p);
                else guardarEnAlmacenApp(p);
            }
        }
    }

    // --------------------------------------------------------- Guardar archivos

    private void guardar(PendingSave p) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            escribirEnMediaStore(p);
        } else if (checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED) {
            escribirEnDescargasPublicas(p);
        } else {
            pendingSave = p;
            requestPermissions(new String[]{Manifest.permission.WRITE_EXTERNAL_STORAGE}, REQ_STORAGE);
        }
    }

    private void escribirEnMediaStore(PendingSave p) {
        try {
            ContentValues valores = new ContentValues();
            valores.put(MediaStore.MediaColumns.DISPLAY_NAME, p.nombre);
            valores.put(MediaStore.MediaColumns.MIME_TYPE, p.mime);
            valores.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/IAbogados");
            valores.put(MediaStore.MediaColumns.IS_PENDING, 1);
            Uri item = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, valores);
            if (item == null) throw new IllegalStateException("No se pudo crear el archivo");
            try (OutputStream os = getContentResolver().openOutputStream(item)) {
                if (os == null) throw new IllegalStateException("Sin salida de escritura");
                os.write(p.datos);
                os.flush();
            }
            valores.clear();
            valores.put(MediaStore.MediaColumns.IS_PENDING, 0);
            getContentResolver().update(item, valores, null, null);
            avisoGuardado(p.nombre, "Descargas/IAbogados/" + p.nombre);
        } catch (Exception e) {
            Toast.makeText(this, "No se pudo guardar el documento: " + e.getMessage(), Toast.LENGTH_LONG).show();
        }
    }

    @SuppressWarnings("deprecation")
    private void escribirEnDescargasPublicas(PendingSave p) {
        try {
            File dir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "IAbogados");
            if (!dir.exists() && !dir.mkdirs()) throw new IllegalStateException("No se pudo crear la carpeta");
            File archivo = archivoUnico(dir, p.nombre);
            try (FileOutputStream fos = new FileOutputStream(archivo)) {
                fos.write(p.datos);
            }
            MediaScannerConnection.scanFile(this, new String[]{archivo.getAbsolutePath()}, new String[]{p.mime}, null);
            avisoGuardado(archivo.getName(), "Descargas/IAbogados/" + archivo.getName());
        } catch (Exception e) {
            guardarEnAlmacenApp(p);
        }
    }

    private void guardarEnAlmacenApp(PendingSave p) {
        try {
            File base = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
            if (base == null) base = getFilesDir();
            File dir = new File(base, "IAbogados");
            if (!dir.exists()) dir.mkdirs();
            File archivo = archivoUnico(dir, p.nombre);
            try (FileOutputStream fos = new FileOutputStream(archivo)) {
                fos.write(p.datos);
            }
            Toast.makeText(this, "Documento guardado en " + archivo.getAbsolutePath(), Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            Toast.makeText(this, "No se pudo guardar el documento", Toast.LENGTH_LONG).show();
        }
    }

    private File archivoUnico(File dir, String nombre) {
        File f = new File(dir, nombre);
        if (!f.exists()) return f;
        int punto = nombre.lastIndexOf('.');
        String base = punto > 0 ? nombre.substring(0, punto) : nombre;
        String ext = punto > 0 ? nombre.substring(punto) : "";
        for (int i = 1; i < 1000; i++) {
            f = new File(dir, base + " (" + i + ")" + ext);
            if (!f.exists()) return f;
        }
        return new File(dir, System.currentTimeMillis() + "_" + nombre);
    }

    private String limpiarNombre(String nombre) {
        String n = nombre == null ? "" : nombre.trim();
        n = n.replaceAll("[\\\\/:*?\"<>|\\r\\n]", "_");
        if (n.isEmpty() || ".".equals(n) || "..".equals(n)) n = "documento";
        if (n.length() > 120) {
            int punto = n.lastIndexOf('.');
            n = punto > 0 && punto > n.length() - 12
                    ? n.substring(0, 100) + n.substring(punto)
                    : n.substring(0, 120);
        }
        return n;
    }

    private void avisoGuardado(String nombre, String ruta) {
        Toast.makeText(this, "Documento guardado en " + ruta, Toast.LENGTH_LONG).show();
    }

    /** Métodos que la página web puede llamar desde JavaScript. */
    public class PuenteNativo {
        @JavascriptInterface
        public void copiar(final String texto) {
            runOnUiThread(() -> {
                try {
                    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null) {
                        cm.setPrimaryClip(ClipData.newPlainText("IAbogados", texto == null ? "" : texto));
                    }
                } catch (Exception ignored) {
                    // sin portapapeles disponible
                }
            });
        }

        @JavascriptInterface
        public void guardarArchivo(String nombre, String mime, String base64) {
            try {
                byte[] datos = Base64.decode(base64 == null ? "" : base64, Base64.DEFAULT);
                final PendingSave p = new PendingSave();
                p.nombre = limpiarNombre(nombre);
                p.mime = (mime == null || mime.trim().isEmpty()) ? "application/octet-stream" : mime;
                p.datos = datos;
                runOnUiThread(() -> guardar(p));
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "No se pudo guardar el documento", Toast.LENGTH_LONG).show());
            }
        }
    }

    // ------------------------------------------------------------- Navegación

    @Override
    public void onBackPressed() {
        if (errorVisible) {
            super.onBackPressed();
            return;
        }
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        long ahora = SystemClock.uptimeMillis();
        if (ahora - lastBackPress < 2200) {
            super.onBackPressed();
        } else {
            lastBackPress = ahora;
            Toast.makeText(this, getString(R.string.salir_confirmar), Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onPause() {
        if (webView != null) webView.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacksAndMessages(null);
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
