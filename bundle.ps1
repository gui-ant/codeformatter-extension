param(
  [Parameter(Mandatory = $true)]
  [ValidateNotNullOrEmpty()]
  [string]$FileName
)

npm run build
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

Compress-Archive -Path manifest.json,background.js,icon.svg,dist -DestinationPath $FileName -Force