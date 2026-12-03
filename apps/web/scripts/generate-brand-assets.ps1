# Generates the Open Graph card and favicon PNG set.
# Usage (Windows): powershell -ExecutionPolicy Bypass -File apps/web/scripts/generate-brand-assets.ps1
# The generated files are committed; the script only needs to be re-run if the artwork changes.

Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$public = Join-Path $root 'public'
$ogDir = Join-Path $public 'og'
New-Item -ItemType Directory -Force -Path $ogDir | Out-Null

function New-SolidBrush {
  param([int]$R, [int]$G, [int]$B, [int]$A = 255)
  return New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb($A, $R, $G, $B))
}

function New-Pen {
  param([int]$R, [int]$G, [int]$B, [int]$A, [float]$Width)
  return New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb($A, $R, $G, $B)), $Width
}

function New-RoundedPath {
  param([float]$X, [float]$Y, [float]$W, [float]$H, [float]$Radius)
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $diameter = $Radius * 2
  $path.AddArc($X, $Y, $diameter, $diameter, 180, 90)
  $path.AddArc($X + $W - $diameter, $Y, $diameter, $diameter, 270, 90)
  $path.AddArc($X + $W - $diameter, $Y + $H - $diameter, $diameter, $diameter, 0, 90)
  $path.AddArc($X, $Y + $H - $diameter, $diameter, $diameter, 90, 90)
  $path.CloseFigure()
  return $path
}

function Add-Text {
  param(
    [System.Drawing.Graphics]$Graphics,
    [string]$Text,
    [string]$FontName,
    [float]$Size,
    [System.Drawing.FontStyle]$Style,
    [System.Drawing.Color]$Color,
    [float]$X,
    [float]$Y,
    [float]$Width,
    [float]$Height,
    [string]$Align = 'Near'
  )
  $font = New-Object System.Drawing.Font($FontName, $Size, $Style, [System.Drawing.GraphicsUnit]::Pixel)
  $brush = New-Object System.Drawing.SolidBrush($Color)
  $format = New-Object System.Drawing.StringFormat
  $format.Alignment = [System.Drawing.StringAlignment]::$Align
  $format.LineAlignment = [System.Drawing.StringAlignment]::Center
  $rect = New-Object System.Drawing.RectangleF($X, $Y, $Width, $Height)
  $Graphics.DrawString($Text, $font, $brush, $rect, $format)
  $font.Dispose()
  $brush.Dispose()
  $format.Dispose()
}

function Set-HighQuality {
  param([System.Drawing.Graphics]$Graphics)
  $Graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $Graphics.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $Graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $Graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
}

# ---------------------------------------------------------------------------
# Open Graph card: 1200 x 630
# ---------------------------------------------------------------------------
$ogWidth = 1200
$ogHeight = 630
$og = New-Object System.Drawing.Bitmap($ogWidth, $ogHeight)
$g = [System.Drawing.Graphics]::FromImage($og)
Set-HighQuality $g

$bg = New-SolidBrush 11 13 18 255
$g.FillRectangle($bg, 0, 0, $ogWidth, $ogHeight)

# Brass glow behind the time dial.
for ($i = 34; $i -ge 0; $i--) {
  $alpha = [int](2 + (34 - $i) * 0.55)
  $radius = 240 + $i * 9
  $glow = New-SolidBrush 200 164 93 $alpha
  $g.FillEllipse($glow, 860 - $radius, 320 - $radius, $radius * 2, $radius * 2)
  $glow.Dispose()
}

# Faint vault grid.
$gridPen = New-Pen 38 43 54 55 1
for ($x = 0; $x -le $ogWidth; $x += 60) {
  $g.DrawLine($gridPen, $x, 0, $x, $ogHeight)
}
for ($y = 0; $y -le $ogHeight; $y += 60) {
  $g.DrawLine($gridPen, 0, $y, $ogWidth, $y)
}
$gridPen.Dispose()

# Time dial, right side.
$dialX = 872
$dialY = 318
$ringPen = New-Pen 200 164 93 190 2
$g.DrawEllipse($ringPen, $dialX - 218, $dialY - 218, 436, 436)
$ringPen.Dispose()
$ringPen = New-Pen 110 139 255 120 1
$g.DrawEllipse($ringPen, $dialX - 178, $dialY - 178, 356, 356)
$ringPen.Dispose()
$ringPen = New-Pen 200 164 93 110 1
$g.DrawEllipse($ringPen, $dialX - 142, $dialY - 142, 284, 284)
$ringPen.Dispose()

$dialFill = New-SolidBrush 18 21 28 235
$g.FillEllipse($dialFill, $dialX - 112, $dialY - 112, 224, 224)
$dialFill.Dispose()
$ringPen = New-Pen 200 164 93 220 2
$g.DrawEllipse($ringPen, $dialX - 112, $dialY - 112, 224, 224)
$ringPen.Dispose()

$dotBrush = New-SolidBrush 200 164 93 255
$g.FillEllipse($dotBrush, $dialX - 6, $dialY - 218 - 6, 12, 12)
$g.FillEllipse($dotBrush, $dialX + 178 - 5, $dialY - 5, 10, 10)
$dotBrush.Dispose()
$dotBrush = New-SolidBrush 110 139 255 255
$g.FillEllipse($dotBrush, $dialX - 5, $dialY + 142 - 5, 10, 10)
$g.FillEllipse($dotBrush, $dialX - 142 - 4, $dialY - 4, 8, 8)
$dotBrush.Dispose()

Add-Text $g '2046' 'Georgia' 64 ([System.Drawing.FontStyle]::Regular) ([System.Drawing.Color]::FromArgb(236, 231, 220)) ($dialX - 112) ($dialY - 66) 224 80 'Center'
Add-Text $g 'VAULT' 'Consolas' 13 ([System.Drawing.FontStyle]::Regular) ([System.Drawing.Color]::FromArgb(154, 160, 174)) ($dialX - 112) ($dialY + 42) 224 24 'Center'

# Left copy.
Add-Text $g "LA NUIT DE L'INFO 2026" 'Consolas' 17 ([System.Drawing.FontStyle]::Bold) ([System.Drawing.Color]::FromArgb(200, 164, 93)) 88 92 620 28
Add-Text $g 'Museum 2046' 'Georgia' 74 ([System.Drawing.FontStyle]::Regular) ([System.Drawing.Color]::FromArgb(236, 231, 220)) 88 142 640 88
Add-Text $g 'Vous avez vu 2046.' 'Georgia' 36 ([System.Drawing.FontStyle]::Regular) ([System.Drawing.Color]::FromArgb(200, 164, 93)) 88 250 620 48
Add-Text $g 'Aidez-nous à nous en souvenir.' 'Arial' 24 ([System.Drawing.FontStyle]::Regular) ([System.Drawing.Color]::FromArgb(154, 160, 174)) 88 306 620 40

$dividerPen = New-Pen 38 43 54 255 1
$g.DrawLine($dividerPen, 88, 402, 640, 402)
$dividerPen.Dispose()

Add-Text $g 'Un musée fictif des accomplissements humains' 'Arial' 17 ([System.Drawing.FontStyle]::Regular) ([System.Drawing.Color]::FromArgb(154, 160, 174)) 88 424 560 28
Add-Text $g '2006 — 2046' 'Consolas' 15 ([System.Drawing.FontStyle]::Regular) ([System.Drawing.Color]::FromArgb(200, 164, 93)) 88 462 300 24

$footerBrush = New-SolidBrush 200 164 93 180
$g.FillRectangle($footerBrush, 88, 548, 64, 2)
$footerBrush.Dispose()
Add-Text $g 'musée · mémoire · futur' 'Consolas' 13 ([System.Drawing.FontStyle]::Regular) ([System.Drawing.Color]::FromArgb(154, 160, 174)) 166 536 360 24

$bg.Dispose()
$g.Dispose()
$og.Save((Join-Path $ogDir 'museum-2046.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$og.Dispose()

# ---------------------------------------------------------------------------
# Favicons: a brass ring and an M, redrawn at each size for crisp edges.
# ---------------------------------------------------------------------------
function New-Favicon {
  param([int]$Size)
  $bmp = New-Object System.Drawing.Bitmap($Size, $Size)
  $fg = [System.Drawing.Graphics]::FromImage($bmp)
  Set-HighQuality $fg

  $scale = $Size / 512.0
  $background = New-SolidBrush 11 13 18 255
  $fg.FillRectangle($background, 0, 0, $Size, $Size)
  $background.Dispose()

  $radius = 104 * $scale
  $border = New-Pen 200 164 93 255 ([Math]::Max(1.0, 16 * $scale))
  $fg.DrawEllipse($border, 256 * $scale - $radius, 256 * $scale - $radius, $radius * 2, $radius * 2)
  $border.Dispose()

  $inner = New-Pen 110 139 255 150 ([Math]::Max(0.75, 4 * $scale))
  $innerRadius = 132 * $scale
  $fg.DrawEllipse($inner, 256 * $scale - $innerRadius, 256 * $scale - $innerRadius, $innerRadius * 2, $innerRadius * 2)
  $inner.Dispose()

  $fontSize = 240 * $scale
  if ($fontSize -lt 8) { $fontSize = 8 }
  Add-Text $fg 'M' 'Georgia' $fontSize ([System.Drawing.FontStyle]::Bold) ([System.Drawing.Color]::FromArgb(236, 231, 220)) 0 0 $Size $Size 'Center'

  $fg.Dispose()
  return $bmp
}

$faviconSizes = @(
  @{ Name = 'favicon-16x16.png'; Size = 16 },
  @{ Name = 'favicon-32x32.png'; Size = 32 },
  @{ Name = 'apple-touch-icon.png'; Size = 180 },
  @{ Name = 'icon-192.png'; Size = 192 },
  @{ Name = 'icon-512.png'; Size = 512 }
)

foreach ($favicon in $faviconSizes) {
  $bitmap = New-Favicon -Size $favicon.Size
  $bitmap.Save((Join-Path $public $favicon.Name), [System.Drawing.Imaging.ImageFormat]::Png)
  $bitmap.Dispose()
}

Write-Host "Brand assets generated in $public"
