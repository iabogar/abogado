# IAbogados para Android

APK nativo (Java + WebView) que instala IAbogados en un celular Android. Abre la versión web publicada de la plataforma — **https://abogado-eight.vercel.app/** — en pantalla completa, con **splash propio y el logo de IAbogados**, y añade lo necesario para que se comporte como una app nativa.

| Dato | Valor |
|---|---|
| APK | `dist-android/IAbogados-Android-0.4.9.apk` (~1 MB) |
| Nombre en el celular | IAbogados |
| Paquete | `co.iabogados.app` |
| Versión | 0.4.9 (versionCode 11) |
| Android mínimo | 7.0 (API 24); objetivo Android 14 (API 34) |
| Firma | v2 + v3 (certificado propio, sin Play Store) |

## Instalar en el celular

1. Copia `IAbogados-Android-0.4.9.apk` al celular (cable USB, Google Drive, WhatsApp, etc.).
2. Ábrelo desde el explorador de archivos del celular.
3. Si Android lo pide, activa **Instalar apps desconocidas** para la app desde la que lo abres (Archivos, Chrome…).
4. Pulsa **Instalar** y luego **Abrir**. El ícono de IAbogados queda en la pantalla de inicio.

Con el celular conectado por USB y depuración USB activa también sirve:

```bash
adb install -r dist-android/IAbogados-Android-0.4.9.apk
```

## Qué hace la app

- **Splash con el logo de IAbogados**: pantalla azul oscuro con el logo, el eslogan «Experiencia Inteligente en el Derecho» y una barra dorada de carga. En Android 12+ el sistema muestra además el ícono (el logo) en su splash de arranque.
- **Sesión persistente**: el inicio de sesión se guarda en el almacenamiento de la WebView (igual que en el navegador).
- **Documentos**: los PDF, Word y TXT que exporta la plataforma (jsPDF, docx, file-saver) se guardan en **Descargas/IAbogados/** del celular y se avisa con un mensaje.
- **Subir documentos**: el selector de archivos de Android funciona en los formularios de la plataforma.
- **Copiar**: los botones de copiar de la web usan el portapapeles nativo de Android.
- **Enlaces externos** (fuentes oficiales, Wompi, correo, teléfono) se abren en el navegador o la app correspondiente; la WebView solo navega dentro de IAbogados.
- **Botón atrás**: retrocede en la web; en la pantalla inicial pide pulsar dos veces para salir.
- **Sin conexión**: si falla la carga aparece una pantalla con el logo, el aviso y el botón **Reintentar**.
- **Permisos**: internet y micrófono (solo si la web lo pide para dictado; se concede dentro de la app). No pide acceso a archivos, contactos ni ubicación.

## Limitaciones

- **Necesita internet.** La app es la web de IAbogados dentro de una WebView; la base de datos, la IA, el monitoreo y los pagos siguen en la nube.
- **Usa la versión desplegada en Vercel.** Los cambios que hagas en el código local solo se verán en el celular cuando se desplieguen a producción (GitHub → Vercel). La URL está en `MainActivity.java` (`APP_URL` y `APP_HOST`); si algún día cambia el dominio de Vercel, se actualizan esas dos constantes y se recompila.
- **No está en Play Store.** Es un APK firmado con certificado propio para instalar manualmente. Publicar en Play Store exigiría un Android App Bundle (.aab) y una cuenta de desarrollador.
- **Dictado por voz**: depende de que el WebView del celular soporte reconocimiento de voz; si no, el botón de dictado de la web puede no estar disponible. El resto funciona igual.
- **SmartScreen/Play Protect** puede mostrar un aviso al instalar un APK de origen desconocido; es normal en apps fuera de Play Store.

## Recompilar el APK

```bash
npm run android:build
```

El script `scripts/compilar-android.mjs` hace todo el proceso sin Android Studio ni Gradle: `aapt2` (recursos) → `javac` → `d8` (DEX) → `zipalign` → `apksigner`. El resultado queda en `dist-android/IAbogados-Android-<versión>.apk`.

### Herramientas necesarias (solo si cambias de PC)

- **JDK 17** (Temurin). En este PC está en `C:\Users\siste\android-dev\jdk17`; también se puede indicar con `JAVA_HOME`.
- **Android SDK** con `platforms;android-34` y `build-tools;34.0.0`. En este PC está en `C:\Users\siste\android-dev\sdk`; también se puede indicar con `ANDROID_SDK_ROOT`.

Instalación desde cero en Windows (PowerShell):

```powershell
$dev = "$env:USERPROFILE\android-dev"
New-Item -ItemType Directory -Force "$dev\downloads" | Out-Null
curl.exe -L -o "$dev\downloads\jdk17.zip" "https://api.adoptium.net/v3/binary/latest/17/ga/windows/x64/jdk/hotspot/normal/eclipse"
curl.exe -L -o "$dev\downloads\cmdline-tools.zip" "https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip"
# Descomprime el JDK en $dev\jdk17 y commandlinetools en $dev\sdk\cmdline-tools\latest
$env:JAVA_HOME = "$dev\jdk17"
$env:ANDROID_SDK_ROOT = "$dev\sdk"
"y`n" * 30 | & "$dev\sdk\cmdline-tools\latest\bin\sdkmanager.bat" --sdk_root="$dev\sdk" --licenses
& "$dev\sdk\cmdline-tools\latest\bin\sdkmanager.bat" --sdk_root="$dev\sdk" "platforms;android-34" "build-tools;34.0.0"
```

## Firma y actualizaciones

- El keystore se crea la primera vez en `android/keystore/iabogados.keystore` (ignorado por git). Alias `iabogados`; contraseña por defecto `iabogados-android` (se puede cambiar con `ANDROID_KEYSTORE_PASS`).
- **Conserva ese archivo.** Android solo permite actualizar una app si la nueva versión está firmada con el mismo keystore; si se pierde, toca desinstalar la app antes de instalar la nueva.
- Para publicar una actualización: sube la versión en `package.json`, sube `ANDROID_VERSION_CODE` (variable de entorno o el valor por defecto del script), ejecuta `npm run android:build` y comparte el nuevo APK. Los datos de sesión se conservan al actualizar.

## Estructura

```
android/
  app/src/main/
    AndroidManifest.xml          Permisos, actividad y temas
    java/co/iabogados/app/
      MainActivity.java          Splash, WebView, descargas, archivos, permisos
    assets/puente.js             Puente JS→Android (guardar PDF/Word, portapapeles)
    res/
      layout/activity_main.xml   Splash con logo, WebView y pantalla de error
      drawable*/                 Fondo degradado, logo redondeado, botón dorado
      mipmap-*/                  Ícono de la app (logo de IAbogados) y adaptive icon
      values*/                   Colores, textos y temas (incl. Android 12+)
  LEEME.md                       Este archivo
scripts/compilar-android.mjs     Compilación y firma del APK
dist-android/                    APK generado (ignorado por git)
```

## Cambios rápidos

- **URL de la app**: constantes `APP_URL` y `APP_HOST` al inicio de `MainActivity.java`.
- **Colores del splash**: `res/values/colors.xml` (`navy`, `gold`…).
- **Logo del splash**: `res/drawable-nodpi/splash_logo.png` (600×600, esquinas redondeadas).
- **Ícono de la app**: `res/mipmap-*/ic_launcher*.png` y `ic_launcher_foreground.png`.

Después de cualquier cambio: `npm run android:build`.
