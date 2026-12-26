#!/usr/bin/env bash
# Builds the signed Android app from this project.
#
#   KEYSTORE=/safe/place/release.jks KEYSTORE_PASSWORD_FILE=/safe/place/password.txt bash android/build.sh
#
# Needs: Node, a JDK and, on Ubuntu:
#   sudo apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
#
# Keep the keystore out of this repository. Without the same keystore, phones
# will refuse to install an update over the app they already have.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${KEYSTORE:?Set KEYSTORE to your signing key}" "${KEYSTORE_PASSWORD_FILE:?Set KEYSTORE_PASSWORD_FILE}"
SDK_JAR=${SDK_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
PUBLIC_URL=${PUBLIC_URL:-https://oseiernest484-hash.github.io/Church-Website/}
VERSION=$(sed -n 's/.*versionName="\([^"]*\)".*/\1/p' android/AndroidManifest.xml)
OUT=android/build
rm -rf "$OUT" && mkdir -p "$OUT/assets" "$OUT/gen" "$OUT/classes"

npx tsc --noEmit
VITE_BASE_PATH=/ VITE_APP=android VITE_PUBLIC_URL="$PUBLIC_URL" npx vite build --outDir "$OUT/assets/www" --emptyOutDir --logLevel warn

aapt package -f -m -J "$OUT/gen" -M android/AndroidManifest.xml -S android/res -I "$SDK_JAR"
javac -nowarn --release 8 -classpath "$SDK_JAR" -d "$OUT/classes" $(find android/src "$OUT/gen" -name '*.java') 2> "$OUT/javac.log" || { cat "$OUT/javac.log"; exit 1; }
dalvik-exchange --dex --min-sdk-version=24 --output="$OUT/classes.dex" "$OUT/classes"
aapt package -f -M android/AndroidManifest.xml -S android/res -A "$OUT/assets" -I "$SDK_JAR" -F "$OUT/unsigned.apk"
(cd "$OUT" && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
apksigner sign --ks "$KEYSTORE" --ks-pass "file:$KEYSTORE_PASSWORD_FILE" --min-sdk-version 24 --out "$OUT/SDA-Santasi-$VERSION.apk" "$OUT/aligned.apk"
rm -f "$OUT/unsigned.apk" "$OUT/aligned.apk"
echo "Built $OUT/SDA-Santasi-$VERSION.apk"
