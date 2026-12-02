# Сборка APK «РПДПГ Кликер»

Игра — веб-приложение (Vite + React), упакованное в Android-обёртку на WebView.

## Готовый APK

`rpdcg-clicker-v1.1.apk` в корне репозитория (ветка `vibe/rpdcg-clicker-77ffdb`):
- package: `ru.rpdpg.clicker`, versionCode 2, versionName 1.1;
- minSdk 23 (Android 6.0+), targetSdk 34;
- подписан debug-ключом (для установки на устройство достаточно; для Google Play нужен release-ключ);
- сохранение игры работает: WebView включает DOM storage, прогресс лежит в localStorage устройства.

Установка: передать файл на телефон и открыть (разрешить установку из неизвестных источников), либо `adb install rpdcg-clicker-v1.1.apk`.

## Сборка из исходников

Скрипт: `android/build-apk.sh` (без Gradle). Зависимости:

- JDK 17+ (`java`, `javac`, `keytool` в PATH);
- Android build-tools 34 (нужны `aapt2`, `d8`, `zipalign`, `apksigner`);
- `platforms/android-34/android.jar`.

```bash
export PATH=/путь/к/jdk/bin:$PATH
BT=/путь/к/build-tools/34.0.0 \
ANDROID_JAR=/путь/к/platforms/android-34/android.jar \
bash android/build-apk.sh
```

Скрипт: собирает фронт (`vite build --base=./` — обязательны относительные пути для WebView),
компилирует ресурсы и `MainActivity`, дексирует, выравнивает и подписывает APK.

## Структура

```
android/
├── AndroidManifest.xml
├── java/ru/rpdpg/clicker/MainActivity.java   # WebView-обёртка (JS + DOM storage включены)
├── res/mipmap/ic_launcher.png                # иконка (генерируется android/make-icon.mjs)
├── make-icon.mjs
└── build-apk.sh
```
