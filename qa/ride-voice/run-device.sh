set -eu
if [ "$1" != "true" ]; then
  cd android
  exec bash gradlew :app:connectedDebugAndroidTest --no-daemon --max-workers=2 -Dorg.gradle.jvmargs=-Xmx1024m
fi
adb install -r -g android/app/build/outputs/apk/debug/app-debug.apk
adb shell cmd media_session volume --stream 3 --set 13
adb shell cmd media_session volume --stream 0 --set 4
if [ "${2:-false}" = "true" ]; then
  node qa/ride-voice/measure.mjs --default
  node qa/ride-voice/score.mjs voice-emulator-results 6
else
  node qa/ride-voice/measure.mjs
  node qa/ride-voice/score.mjs
fi
