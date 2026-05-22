$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Drawing

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$CharacterDir = Join-Path $Root "public\characters\keshippi_normalized"
$PreviewDir = Join-Path $Root "outputs\images\other\character-normalization"
$ReportPath = Join-Path $CharacterDir "manual-refinement-report.json"
$PreviewPath = Join-Path $PreviewDir "keshippi-manual-refine-before-after.png"

New-Item -ItemType Directory -Force $PreviewDir | Out-Null

$Refinements = @(
  [PSCustomObject]@{
    Expression = "joy_big"
    TranslateX = 0
    TranslateY = 12
    Reason = "Manual face-priority adjustment after automatic normalization"
  },
  [PSCustomObject]@{
    Expression = "fired_up"
    TranslateX = 0
    TranslateY = 14
    Reason = "Manual face-priority adjustment; flame effect ignored for alignment judgement"
  }
)

function Get-RepoRelativePath {
  param([string]$Path)

  return (($Path.Replace($Root.Path + [System.IO.Path]::DirectorySeparatorChar, "")) -replace "\\", "/")
}

function New-TransparentBitmap {
  param(
    [int]$Width = 1024,
    [int]$Height = 1024
  )

  $bitmap = [System.Drawing.Bitmap]::new($Width, $Height, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
  $graphics.Clear([System.Drawing.Color]::Transparent)
  $graphics.Dispose()

  return $bitmap
}

function Copy-ShiftedPng {
  param(
    [string]$InputPath,
    [string]$OutputPath,
    [int]$TranslateX,
    [int]$TranslateY
  )

  $source = [System.Drawing.Bitmap]::new($InputPath)
  $output = New-TransparentBitmap -Width 1024 -Height 1024
  $graphics = [System.Drawing.Graphics]::FromImage($output)
  $graphics.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceOver
  $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $graphics.DrawImage($source, $TranslateX, $TranslateY, 1024, 1024)
  $graphics.Dispose()
  $source.Dispose()
  $output.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $output.Dispose()
}

function Draw-Checker {
  param(
    [System.Drawing.Graphics]$Graphics,
    [int]$X,
    [int]$Y,
    [int]$Width,
    [int]$Height
  )

  $light = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 242, 242, 242))
  $dark = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(255, 226, 226, 226))

  for ($py = 0; $py -lt $Height; $py += 16) {
    for ($px = 0; $px -lt $Width; $px += 16) {
      $brush = if ((([Math]::Floor($px / 16) + [Math]::Floor($py / 16)) % 2) -eq 0) { $light } else { $dark }
      $Graphics.FillRectangle($brush, $X + $px, $Y + $py, 16, 16)
    }
  }

  $light.Dispose()
  $dark.Dispose()
}

function Save-Preview {
  param(
    [array]$Items,
    [string]$OutputPath
  )

  $cell = 220
  $labelHeight = 26
  $preview = [System.Drawing.Bitmap]::new($cell * 2, ($cell + $labelHeight) * $Items.Count, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $graphics = [System.Drawing.Graphics]::FromImage($preview)
  $graphics.Clear([System.Drawing.Color]::White)
  $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $font = [System.Drawing.Font]::new("Arial", 10)
  $brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::Black)

  for ($index = 0; $index -lt $Items.Count; $index++) {
    $item = $Items[$index]
    $y = $index * ($cell + $labelHeight)
    Draw-Checker -Graphics $graphics -X 0 -Y $y -Width $cell -Height $cell
    Draw-Checker -Graphics $graphics -X $cell -Y $y -Width $cell -Height $cell

    $before = [System.Drawing.Image]::FromFile($item.Before)
    $after = [System.Drawing.Image]::FromFile($item.After)
    $graphics.DrawImage($before, 0, $y, $cell, $cell)
    $graphics.DrawImage($after, $cell, $y, $cell, $cell)
    $graphics.DrawString("$($item.Expression) before", $font, $brush, 4, $y + $cell + 4)
    $graphics.DrawString("after dx=$($item.TranslateX), dy=$($item.TranslateY)", $font, $brush, $cell + 4, $y + $cell + 4)
    $before.Dispose()
    $after.Dispose()
  }

  $brush.Dispose()
  $font.Dispose()
  $graphics.Dispose()
  $preview.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $preview.Dispose()
}

$PreviewItems = @()
$Results = @()

foreach ($refinement in $Refinements) {
  $imagePath = Join-Path $CharacterDir "$($refinement.Expression).png"
  $beforePath = Join-Path $PreviewDir "keshippi-$($refinement.Expression)-before-manual.png"

  if (!(Test-Path $imagePath)) {
    throw "Missing normalized image: $imagePath"
  }

  if (!(Test-Path $beforePath)) {
    Copy-Item -LiteralPath $imagePath -Destination $beforePath -Force
  }

  Copy-ShiftedPng -InputPath $beforePath -OutputPath $imagePath -TranslateX $refinement.TranslateX -TranslateY $refinement.TranslateY

  $PreviewItems += [PSCustomObject]@{
    Expression = $refinement.Expression
    Before = $beforePath
    After = $imagePath
    TranslateX = $refinement.TranslateX
    TranslateY = $refinement.TranslateY
  }

  $Results += [PSCustomObject]@{
    expression = $refinement.Expression
    input = Get-RepoRelativePath -Path $beforePath
    output = Get-RepoRelativePath -Path $imagePath
    translateX = $refinement.TranslateX
    translateY = $refinement.TranslateY
    scale = 1
    note = $refinement.Reason
  }
}

Save-Preview -Items $PreviewItems -OutputPath $PreviewPath

$Report = [PSCustomObject]@{
  baseDirectory = "public/characters/keshippi_normalized"
  preview = Get-RepoRelativePath -Path $PreviewPath
  refinements = $Results
}

$Report | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $ReportPath -Encoding UTF8

Write-Output "expression,translateX,translateY,scale,output"
foreach ($result in $Results) {
  Write-Output "$($result.expression),$($result.translateX),$($result.translateY),$($result.scale),$($result.output)"
}
Write-Output "preview,$(Get-RepoRelativePath -Path $PreviewPath)"
