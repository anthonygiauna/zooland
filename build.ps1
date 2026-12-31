# Assemble src/ en un seul fichier jouable hors ligne : dist/index.html
# Utilisation : powershell -ExecutionPolicy Bypass -File build.ps1
$ErrorActionPreference = 'Stop'
$src  = Join-Path $PSScriptRoot 'src'
$utf8 = New-Object System.Text.UTF8Encoding $false
$html = [IO.File]::ReadAllText((Join-Path $src 'index.html'), $utf8).Replace("`r", '')
$css  = [IO.File]::ReadAllText((Join-Path $src 'styles/main.css'), $utf8).Replace("`r", '')
$html = $html.Replace('<link rel="stylesheet" href="styles/main.css">', "<style>`n$css</style>")
$js   = New-Object System.Text.StringBuilder
foreach ($m in [regex]::Matches($html, '<script src="([^"]+)"></script>\n?')) {
  [void]$js.Append([IO.File]::ReadAllText((Join-Path $src $m.Groups[1].Value), $utf8).Replace("`r", '').Replace("'use strict';`n", '') + "`n")
  $html = $html.Replace($m.Value, '')
}
$html = $html.Replace('</body>', "<script>`n'use strict';`n{`n" + $js.ToString() + "}`n</script>`n</body>")
$dist = Join-Path $PSScriptRoot 'dist'
[void](New-Item -ItemType Directory -Force $dist)
[IO.File]::WriteAllText((Join-Path $dist 'index.html'), $html, $utf8)
# Fichiers de l'appli installable ; la version du cache suit le contenu
$pwa = Join-Path $src 'pwa'
[void](New-Item -ItemType Directory -Force (Join-Path $dist 'icons'))
Copy-Item (Join-Path $pwa 'manifest.webmanifest') $dist -Force
Copy-Item (Join-Path $pwa 'icons\*.png') (Join-Path $dist 'icons') -Force
$h = [BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($utf8.GetBytes($html))).Replace('-', '').Substring(0, 10).ToLower()
[IO.File]::WriteAllText((Join-Path $dist 'sw.js'), [IO.File]::ReadAllText((Join-Path $pwa 'sw.js'), $utf8).Replace('__VERSION__', $h), $utf8)
"dist/index.html : $([math]::Round($html.Length / 1kb)) Ko"
