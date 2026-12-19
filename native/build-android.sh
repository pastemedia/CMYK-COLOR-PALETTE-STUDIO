set -eu
tools=/tmp/chroma-tools
export PATH="$tools/android-15:$PATH"
jar=$tools/android-35/android.jar
keys="$HOME/.chroma-release"
mkdir -p classes
java -jar "$tools/ecj.jar" -1.8 -nowarn -proc:none -classpath "$jar" -d classes Studio.java
d8 --min-api 26 --lib "$jar" --output . classes/com/pastemedia/chroma/*.class
aapt2 compile --dir res -o res.zip
aapt2 link -I "$jar" --manifest AndroidManifest.xml -A assets -o unsigned.apk res.zip
zip -q unsigned.apk classes.dex
zipalign -f 4 unsigned.apk aligned.apk
umask 077
mkdir -p "$keys"
if [ ! -e "$keys/chroma.p12" ]; then
 openssl rand -hex 24 > "$keys/password"
 keytool -genkeypair -keystore "$keys/chroma.p12" -storepass:file "$keys/password" -keyalg RSA -keysize 3072 -validity 10000 -alias chroma -dname "CN=Chroma Studio"
fi
apksigner sign --ks "$keys/chroma.p12" --ks-pass "file:$keys/password" --out ../Chroma.apk aligned.apk
apksigner verify --verbose ../Chroma.apk
aapt dump badging ../Chroma.apk |head -10
