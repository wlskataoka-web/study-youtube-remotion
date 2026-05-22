param(
  [string]$Root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
)

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing
Add-Type -Path (Join-Path $PSScriptRoot "CharacterV2LayerBuilder.cs") -ReferencedAssemblies "System.Drawing"

$characters = @("enpitchi", "keshippi")
$poses = @("normal", "pointing", "surprised", "thinking", "laughing", "shy")

$mouthRoi = @{
  enpitchi = @{
    normal = @(0.43, 0.49, 0.43, 0.42)
    pointing = @(0.43, 0.49, 0.43, 0.42)
    surprised = @(0.43, 0.48, 0.43, 0.42)
    thinking = @(0.43, 0.49, 0.43, 0.42)
    laughing = @(0.42, 0.48, 0.42, 0.42)
    shy = @(0.43, 0.49, 0.43, 0.42)
  }
  keshippi = @{
    normal = @(0.43, 0.59, 0.43, 0.36)
    pointing = @(0.43, 0.59, 0.43, 0.36)
    surprised = @(0.43, 0.58, 0.43, 0.36)
    thinking = @(0.43, 0.59, 0.43, 0.36)
    laughing = @(0.42, 0.58, 0.42, 0.36)
    shy = @(0.43, 0.59, 0.43, 0.36)
  }
}

foreach ($character in $characters) {
  foreach ($pose in $poses) {
    $sourceDir = Join-Path $Root "public\characters\$($character)_v2\$pose"
    if (!(Test-Path $sourceDir)) {
      continue
    }

    $outputDir = Join-Path $Root "public\characters\$($character)_v2_layers\$pose"
    $roi = $mouthRoi[$character][$pose]
    [CharacterV2LayerBuilder]::Build($sourceDir, $outputDir, $roi[0], $roi[1], $roi[2], $roi[3])
    Write-Host "built $character/$pose"
  }
}
