param(
  [Parameter(Mandatory = $true)]
  [ValidateNotNullOrEmpty()]
  [string]$FileName,
  [ValidateSet("firefox", "chrome")]
  [string]$Browser = "firefox"
)

if ($Browser -eq "chrome") {
  npm run build:chrome
} else {
  npm run build
}
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

if ($Browser -eq "chrome") {
  Compress-Archive -Path build\chrome\manifest.json,build\chrome\background.js,build\chrome\icon.png,build\chrome\dist -DestinationPath $FileName -Force
} else {
  Compress-Archive -Path manifest.json,background.js,icon.svg,dist -DestinationPath $FileName -Force
}