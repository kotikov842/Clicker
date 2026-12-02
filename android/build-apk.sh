#!/usr/bin/env bash
# Сборка APK «РПДПГ Кликер» без Gradle: aapt2 + javac + d8 + zipalign + apksigner.
# Требуются: JDK 17+, Android build-tools (aapt2, d8, zipalign, apksigner), android.jar (API 34).
#
# Переменные окружения:
#   BT        — путь к build-tools (например /opt/android/build-tools/34.0.0)
#   ANDROID_JAR — путь к platforms/android-34/android.jar
#   JDK       — путь к JDK (по умолчанию берётся java/javac из PATH)
#
# Результат: ../rpdcg-clicker-v1.3.apk в корне репозитория.

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BT="${BT:-/tmp/bt/android-14}"
ANDROID_JAR="${ANDROID_JAR:-/tmp/platform/android-34/android.jar}"
BUILD="$ROOT/android/build"

JAVA="${JDK:+$JDK/bin/java}"
JAVAC="${JDK:+$JDK/bin/javac}"
KEYTOOL="${JDK:+$JDK/bin/keytool}"
JAVA="${JAVA:-java}"
JAVAC="${JAVAC:-javac}"
KEYTOOL="${KEYTOOL:-keytool}"

rm -rf "$BUILD"
mkdir -p "$BUILD/gen" "$BUILD/classes" "$BUILD/dex" "$BUILD/assets"

echo "==> Сборка веб-приложения (относительные пути для WebView)"
(cd "$ROOT" && npx vite build --base=./ >/dev/null)
echo "==> Инлайн JS/CSS в index.html (file:// блокирует module-импорты)"
node "$ROOT/android/inline-assets.mjs" "$ROOT/dist"
cp -r "$ROOT/dist/." "$BUILD/assets/"

echo "==> Компиляция ресурсов (aapt2 compile)"
"$BT/aapt2" compile --dir "$ROOT/android/res" -o "$BUILD/res.zip"

echo "==> Линковка ресурсов и манифеста (aapt2 link)"
"$BT/aapt2" link \
  -o "$BUILD/base.apk" \
  -I "$ANDROID_JAR" \
  --manifest "$ROOT/android/AndroidManifest.xml" \
  --java "$BUILD/gen" \
  -A "$BUILD/assets" \
  --min-sdk-version 23 \
  --target-sdk-version 34 \
  --version-code 3 \
  --version-name 1.2 \
  --auto-add-overlay \
  "$BUILD/res.zip"

echo "==> Компиляция Java (javac)"
"$JAVAC" -source 8 -target 8 \
  -bootclasspath "$ANDROID_JAR" \
  -classpath "$ANDROID_JAR" \
  -d "$BUILD/classes" \
  "$ROOT/android/java/ru/rpdpg/clicker/MainActivity.java" \
  "$BUILD/gen/ru/rpdpg/clicker/R.java"

echo "==> Дексация (d8)"
find "$BUILD/classes" -name '*.class' > "$BUILD/classes.txt"
(cd "$BUILD/dex" && "$BT/d8" --release --lib "$ANDROID_JAR" --output . @"$BUILD/classes.txt")

echo "==> Добавление classes.dex в APK"
(cd "$BUILD/dex" && zip -q -j "$BUILD/base.apk" classes.dex)

echo "==> Выравнивание (zipalign)"
"$BT/zipalign" -f -p 4 "$BUILD/base.apk" "$BUILD/aligned.apk"

echo "==> Подпись (apksigner, debug-ключ)"
KS="$BUILD/debug.keystore"
if [ ! -f "$KS" ]; then
  "$KEYTOOL" -genkeypair -keystore "$KS" -storepass android -keypass android \
    -alias androiddebugkey -dname "CN=RPDPG Debug,O=RPDPG,C=RU" \
    -keyalg RSA -keysize 2048 -validity 10000 >/dev/null 2>&1
fi
"$BT/apksigner" sign \
  --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --out "$ROOT/rpdcg-clicker-v1.3.apk" \
  "$BUILD/aligned.apk"

"$BT/apksigner" verify --print-certs "$ROOT/rpdcg-clicker-v1.3.apk" | head -4
echo "==> Готово: $ROOT/rpdcg-clicker-v1.3.apk"
