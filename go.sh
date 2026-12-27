# bash go.sh   build, check the logic, make the APK (needs the signing key in key/, see README)
cd "$(dirname "$0")" && node build.js 3.0 && node tests/logic.js && powershell -NoProfile -ExecutionPolicy Bypass -File android/build.ps1 -VersionCode 3 -VersionName 3.0 | tail -1
