# bash go.sh   build, check the logic, make the APK (needs the signing key in key/, see README)
cd "$(dirname "$0")" && node build.js 4.0 && node tests/logic.js && powershell -NoProfile -ExecutionPolicy Bypass -File android/build.ps1 -VersionCode 4 -VersionName 4.0 | tail -1
