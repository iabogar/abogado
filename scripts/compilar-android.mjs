#!/usr/bin/env node
/**
 * Compila la app de Android de IAbogados SIN Android Studio ni Gradle:
 * usa directamente las herramientas del SDK de Android (aapt2, d8, zipalign,
 * apksigner) y el JDK. Genera un APK firmado listo para instalar.
 *
 * Requisitos:
 *   - JDK 17            (por defecto en %USERPROFILE%\android-dev\jdk17 o JAVA_HOME)
 *   - Android SDK       (por defecto en %USERPROFILE%\android-dev\sdk o ANDROID_SDK_ROOT)
 *       platforms;android-34  y  build-tools;34.0.0
 *
 * Uso:
 *   npm run android:build
 *
 * Variables opcionales:
 *   ANDROID_VERSION_CODE   código de versión (por defecto 11)
 *   ANDROID_KEYSTORE_PASS  contraseña del keystore (por defecto la documentada)
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dirAndroid = path.join(raiz, "android");
const mainDir = path.join(dirAndroid, "app", "src", "main");
const buildDir = path.join(dirAndroid, ".build");
const dirSalida = path.join(raiz, "dist-android");

const pkg = JSON.parse(fs.readFileSync(path.join(raiz, "package.json"), "utf8"));
const versionName = pkg.version;
const versionCode = Number(process.env.ANDROID_VERSION_CODE || 11);
const KEY_ALIAS = "iabogados";
const KEY_PASS = process.env.ANDROID_KEYSTORE_PASS || "iabogados-android";
const keystore = path.join(dirAndroid, "keystore", "iabogados.keystore");

const home = process.env.USERPROFILE || os.homedir();
const sdk = process.env.ANDROID_SDK_ROOT || process.env.ANDROID_HOME || path.join(home, "android-dev", "sdk");
let javaHome = process.env.JAVA_HOME || "";
if (!javaHome || !fs.existsSync(path.join(javaHome, "bin", "javac.exe"))) {
  javaHome = path.join(home, "android-dev", "jdk17");
}

function primerDirectorio(padre, preferido) {
  if (preferido && fs.existsSync(path.join(padre, preferido))) return path.join(padre, preferido);
  if (!fs.existsSync(padre)) return null;
  const dirs = fs
    .readdirSync(padre, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort()
    .reverse();
  return dirs.length ? path.join(padre, dirs[0]) : null;
}

const ext = process.platform === "win32" ? ".exe" : "";
const dirBuildTools = process.env.ANDROID_BUILD_TOOLS || primerDirectorio(path.join(sdk, "build-tools"), "34.0.0");
const dirPlataforma = process.env.ANDROID_PLATFORM || primerDirectorio(path.join(sdk, "platforms"), "android-34");
const java = path.join(javaHome, "bin", `java${ext}`);
const javac = path.join(javaHome, "bin", `javac${ext}`);
const jar = path.join(javaHome, "bin", `jar${ext}`);
const keytool = path.join(javaHome, "bin", `keytool${ext}`);

function falta(ruta, que) {
  if (!ruta || !fs.existsSync(ruta)) {
    console.error(`\n✖ Falta ${que}: ${ruta || "(no encontrado)"}`);
    console.error(
      "  Instala el JDK 17 y el SDK de Android (platforms;android-34 y build-tools;34.0.0).\n" +
        "  Ver android/LEEME.md, sección «Herramientas necesarias».\n"
    );
    process.exit(1);
  }
}

falta(java, "Java (JDK 17)");
falta(javac, "javac (JDK 17)");
const aapt2 = path.join(dirBuildTools || "", `aapt2${ext}`);
const zipalign = path.join(dirBuildTools || "", `zipalign${ext}`);
const d8Jar = path.join(dirBuildTools || "", "lib", "d8.jar");
const apksignerJar = path.join(dirBuildTools || "", "lib", "apksigner.jar");
const androidJar = path.join(dirPlataforma || "", "android.jar");
falta(aapt2, "aapt2 (Android SDK build-tools)");
falta(zipalign, "zipalign (Android SDK build-tools)");
falta(d8Jar, "d8.jar (Android SDK build-tools)");
falta(apksignerJar, "apksigner.jar (Android SDK build-tools)");
falta(androidJar, "android.jar (Android SDK platforms)");

const entorno = { ...process.env, JAVA_HOME: javaHome, ANDROID_SDK_ROOT: sdk };

function ejecutar(cmd, args, opciones = {}) {
  const res = spawnSync(cmd, args, { stdio: "inherit", env: entorno, ...opciones });
  if (res.error) {
    console.error(`\n✖ No se pudo ejecutar ${path.basename(cmd)}: ${res.error.message}`);
    process.exit(1);
  }
  if (res.status !== 0) {
    console.error(`\n✖ Falló ${path.basename(cmd)} (código ${res.status}).`);
    process.exit(res.status ?? 1);
  }
}

function paso(msg) {
  console.log(`\n▶ ${msg}`);
}

function listarArchivos(dir, filtro) {
  const salida = [];
  const recorrer = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) recorrer(p);
      else if (e.isFile() && filtro(p)) salida.push(p);
    }
  };
  recorrer(dir);
  return salida;
}

function copiarSiExiste(origen, destino) {
  if (!fs.existsSync(origen)) return false;
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.copyFileSync(origen, destino);
  return true;
}

// ------------------------------------------------------------------ compilar

fs.rmSync(buildDir, { recursive: true, force: true });
const dirGen = path.join(buildDir, "gen");
const dirClasses = path.join(buildDir, "classes");
const dirDex = path.join(buildDir, "dex");
for (const d of [dirGen, dirClasses, dirDex]) fs.mkdirSync(d, { recursive: true });
fs.mkdirSync(dirSalida, { recursive: true });

paso("Compilando recursos (aapt2 compile)…");
const resZip = path.join(buildDir, "recursos.zip");
ejecutar(aapt2, ["compile", "--dir", path.join(mainDir, "res"), "-o", resZip]);

paso("Enlazando recursos y manifiesto (aapt2 link)…");
const apkSinFirmar = path.join(buildDir, "app-unsigned.apk");
ejecutar(aapt2, [
  "link",
  "-o", apkSinFirmar,
  "-I", androidJar,
  "--manifest", path.join(mainDir, "AndroidManifest.xml"),
  "-R", resZip,
  "-A", path.join(mainDir, "assets"),
  "--java", dirGen,
  "--min-sdk-version", "24",
  "--target-sdk-version", "34",
  "--version-code", String(versionCode),
  "--version-name", versionName,
  "--auto-add-overlay",
]);

paso("Compilando Java (javac)…");
const fuentes = [
  ...listarArchivos(path.join(mainDir, "java"), (p) => p.endsWith(".java")),
  ...listarArchivos(dirGen, (p) => p.endsWith(".java")),
];
const listaFuentes = path.join(buildDir, "fuentes.txt");
fs.writeFileSync(listaFuentes, fuentes.map((f) => `"${f.replace(/\\/g, "/")}"`).join("\n"));
ejecutar(javac, [
  "-encoding", "UTF-8",
  "-source", "8",
  "-target", "8",
  "-nowarn",
  "-Xlint:-options",
  "-classpath", androidJar,
  "-d", dirClasses,
  `@${listaFuentes}`,
]);

paso("Convirtiendo a DEX (d8)…");
const clases = listarArchivos(dirClasses, (p) => p.endsWith(".class"));
ejecutar(java, [
  "-cp", d8Jar,
  "com.android.tools.r8.D8",
  "--release",
  "--lib", androidJar,
  "--min-api", "24",
  "--output", dirDex,
  ...clases,
]);
if (!fs.existsSync(path.join(dirDex, "classes.dex"))) {
  console.error("\n✖ d8 no generó classes.dex.");
  process.exit(1);
}

paso("Empaquetando classes.dex…");
ejecutar(jar, ["--update", "--file", apkSinFirmar, "-C", dirDex, "classes.dex"]);

paso("Alineando el APK (zipalign)…");
const apkAlineado = path.join(buildDir, "app-aligned.apk");
ejecutar(zipalign, ["-f", "4", apkSinFirmar, apkAlineado]);

// ------------------------------------------------------------------ firmar

if (!fs.existsSync(keystore)) {
  paso("Generando keystore para firmar (solo la primera vez)…");
  fs.mkdirSync(path.dirname(keystore), { recursive: true });
  ejecutar(keytool, [
    "-genkeypair",
    "-keystore", keystore,
    "-storetype", "PKCS12",
    "-storepass", KEY_PASS,
    "-keypass", KEY_PASS,
    "-alias", KEY_ALIAS,
    "-keyalg", "RSA",
    "-keysize", "2048",
    "-validity", "10000",
    "-dname", "CN=IAbogados, OU=Android, O=IAbogados, L=Bogota, C=CO",
  ]);
}

paso("Firmando el APK (apksigner)…");
const nombreSalida = `IAbogados-Android-${versionName}.apk`;
const apkFinal = path.join(dirSalida, nombreSalida);
ejecutar(java, [
  "-jar", apksignerJar,
  "sign",
  "--ks", keystore,
  "--ks-key-alias", KEY_ALIAS,
  "--ks-pass", `pass:${KEY_PASS}`,
  "--key-pass", `pass:${KEY_PASS}`,
  "--out", apkFinal,
  apkAlineado,
]);

paso("Verificando la firma…");
ejecutar(java, ["-jar", apksignerJar, "verify", "--verbose", "--print-certs", apkFinal]);

paso("Resumen del APK");
const badging = spawnSync(aapt2, ["dump", "badging", apkFinal], { env: entorno, encoding: "utf8" });
if (badging.status === 0) {
  const lineas = (badging.stdout || "").split(/\r?\n/);
  const interesantes = lineas.filter((l) =>
    /^(package:|sdkVersion:|targetSdkVersion:|application-label:|launchable-activity:|application-icon-640:)/.test(l)
  );
  for (const l of interesantes) console.log("  " + l);
}
const tamano = (fs.statSync(apkFinal).size / (1024 * 1024)).toFixed(2);
console.log(`\n✅ APK listo: ${apkFinal} (${tamano} MB)`);
console.log("   Instálalo en el celular copiándolo y abriéndolo, o con: adb install -r \"" + apkFinal + "\"");
