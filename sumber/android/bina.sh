#!/bin/bash
# Perlu (Ubuntu/Debian): apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk-headless
# Guna: python3 sumber/bina.py, kemudian MIMBAR_KUNCI=/laluan/ke/kunci ./bina.sh   -> ../Mimbar.apk. Naikkan versionCode dahulu.
set -e
cd "$(dirname "$0")"
JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf keluar && mkdir -p keluar/gen keluar/kelas keluar/assets/www
cp -r web/. keluar/assets/www/ && rm -f keluar/assets/www/sw.js
aapt package -f -M AndroidManifest.xml -S res -A keluar/assets -I "$JAR" -J keluar/gen -F keluar/a.apk -0 woff2
javac -nowarn -source 8 -target 8 -bootclasspath "$JAR" -d keluar/kelas $(find src keluar/gen -name '*.java') 2>&1 | grep -v -E 'warning|Picked up|^Note' || true
dalvik-exchange --dex --min-sdk-version=24 --output=keluar/classes.dex keluar/kelas
(cd keluar && aapt add a.apk classes.dex >/dev/null)
zipalign -f -p 4 keluar/a.apk keluar/b.apk
# Kunci asal pernah terdedah kepada umum, jadi APK ditandatangani dengan kunci baharu. lineage.bin membolehkan Android 9 ke atas menerima
# pertukaran itu sebagai kemas kini biasa. Folder kunci TIDAK ada dalam GitHub; simpan salinannya sendiri.
K=${MIMBAR_KUNCI:-../kunci}
apksigner sign --lineage $K/lineage.bin --ks $K/lama/mimbar.jks --ks-key-alias mimbar --ks-pass file:$K/lama/kata-laluan.txt --next-signer --ks $K/mimbar2.jks --ks-key-alias mimbar --ks-pass file:$K/kata-laluan.txt --out ../Mimbar.apk keluar/b.apk
rm -f ../Mimbar.apk.idsig
