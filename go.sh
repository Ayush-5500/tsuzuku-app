# bash go.sh   build, check the logic, make the APK
cd "$(dirname "$0")" && node build.js && node tests/logic.js && powershell -NoProfile -ExecutionPolicy Bypass -File android/build.ps1 | tail -1
