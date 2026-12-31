# Petit serveur local pour tester le jeu : http://localhost:8123/
param([int]$Port = 8123)
$root = Join-Path $PSScriptRoot 'dist'
$l = New-Object System.Net.HttpListener; $l.Prefixes.Add("http://localhost:$Port/"); $l.Start()
"Zooland : http://localhost:$Port/"
while ($l.IsListening) {
  $c = $l.GetContext()
  if ($c.Request.Url.AbsolutePath -in '/', '/index.html') {
    $b = [IO.File]::ReadAllBytes((Join-Path $root 'index.html'))
    $c.Response.ContentType = 'text/html; charset=utf-8'; $c.Response.Headers['Cache-Control'] = 'no-store'
    $c.Response.OutputStream.Write($b, 0, $b.Length)
  } else { $c.Response.StatusCode = 404 }
  $c.Response.Close()
}
