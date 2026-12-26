# Builds the Tsuzuku app (Android 8 and newer) without Gradle. Run "node build.js" one folder up first.
# Needs key\tsuzuku.jks and key\password.txt (see README, "Build it yourself"). Never commit them. Always the same key: another key cannot update the installed app.
param([int]$VersionCode = 1, [string]$VersionName = "1.0",
  [string]$Private = "$PSScriptRoot\..\key",
  [string]$Sdk = "$env:USERPROFILE\Android\Sdk", [string]$Jdk = "C:\Program Files\Microsoft\jdk-17.0.21.103-hotspot\bin")
$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot
$bt = "$Sdk\build-tools\36.0.0"; $jar = "$Sdk\platforms\android-34\android.jar"; $b = "$env:TEMP\tsuzuku-build-$(Get-Date -Format yyyyMMdd-HHmmss)" # a new folder every time, Windows clears old ones
New-Item -ItemType Directory -Force "$b\classes", "$b\dex", "$b\assets" | Out-Null
Copy-Item ..\dist\www\* "$b\assets" -Recurse -ErrorAction Stop
& "$bt\aapt2.exe" compile --dir res -o "$b\res.zip"; if ($LASTEXITCODE) { throw "aapt2 compile" }
& "$bt\aapt2.exe" link -o "$b\base.apk" -I $jar --manifest AndroidManifest.xml -A "$b\assets" "$b\res.zip" --min-sdk-version 26 --target-sdk-version 34 --version-code $VersionCode --version-name $VersionName
if ($LASTEXITCODE) { throw "aapt2 link" }
$srcs = Get-ChildItem -Recurse -Filter *.java src | ForEach-Object { $_.FullName }
& "$Jdk\javac.exe" -nowarn -Xlint:-options -source 8 -target 8 -encoding UTF-8 -bootclasspath $jar -classpath "$bt\core-lambda-stubs.jar" -d "$b\classes" $srcs; if ($LASTEXITCODE) { throw "javac" }
& "$Jdk\jar.exe" cf "$b\classes.jar" -C "$b\classes" .; if ($LASTEXITCODE) { throw "jar" }
& "$bt\d8.bat" --release --min-api 26 --lib $jar --output "$b\dex" "$b\classes.jar"; if ($LASTEXITCODE) { throw "d8" }
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$z = [System.IO.Compression.ZipFile]::Open("$b\base.apk", "Update")
[System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($z, "$b\dex\classes.dex", "classes.dex", "Optimal") | Out-Null; $z.Dispose()
& "$bt\zipalign.exe" -f -p 4 "$b\base.apk" "$b\aligned.apk"; if ($LASTEXITCODE) { throw "zipalign" }
$out = "$PSScriptRoot\..\dist\Tsuzuku_v$VersionName.apk"
& "$Jdk\java.exe" -jar "$bt\lib\apksigner.jar" sign --ks "$Private\tsuzuku.jks" --ks-key-alias tsuzuku --ks-pass "file:$Private\password.txt" --min-sdk-version 26 --v1-signing-enabled true --v2-signing-enabled true --v4-signing-enabled false --out $out "$b\aligned.apk"; if ($LASTEXITCODE) { throw "apksigner" }
& "$Jdk\java.exe" -jar "$bt\lib\apksigner.jar" verify --min-sdk-version 26 $out; if ($LASTEXITCODE) { throw "verify" }
Write-Host "Built $out"
