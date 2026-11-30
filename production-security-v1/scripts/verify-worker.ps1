<#
  1N Production Asset Gateway doğrulama — Windows PowerShell (jq / Git Bash GEREKMEZ).
  Kullanım:  powershell -ExecutionPolicy Bypass -File verify-worker.ps1
  Opsiyonel: -Base "https://1n-production-assets.app-309.workers.dev" -Ver "v1"
  R2'ye ZIP yüklendikten SONRA çalıştırın. SHA-256 manifest bütünlük testi dahildir.
#>
param(
  [string]$Base = "https://1n-production-assets.app-309.workers.dev",
  [string]$Ver  = "v1",
  [string]$Origin = "https://www.reklam1n.com"
)
$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$pass = 0; $fail = 0
function Chk($cond, $name) { if ($cond) { $script:pass++ } else { $script:fail++; Write-Host "  KALDI: $name" -ForegroundColor Red } }
function Req($url, $headers, $method) {
  if (-not $method) { $method = "GET" }
  try {
    $r = Invoke-WebRequest -Uri $url -Headers $headers -Method $method -MaximumRedirection 0 -UseBasicParsing
    return @{ code = [int]$r.StatusCode; headers = $r.Headers; bytes = $r.RawContentLength; content = $r.Content; raw = $r.RawContentStream }
  } catch {
    $resp = $_.Exception.Response
    if ($resp) { return @{ code = [int]$resp.StatusCode; headers = @{}; err = $true } }
    return @{ code = 0; headers = @{}; err = $true }
  }
}
function Sha256Bytes([byte[]]$b) { $h=[System.Security.Cryptography.SHA256]::Create(); ($h.ComputeHash($b) | ForEach-Object { $_.ToString("x2") }) -join "" }

Write-Host "== Gateway: $Base/$Ver"
$ban = (Req "$Base/" @{}).content
Chk ($ban -eq "1N DIGITAL MEDIA | Production Asset Gateway V1.2.2") "kök banner surumu"
$H = @{ Origin = $Origin }

# 1) Temel JS: 200 + MIME + CORS + ETag + nosniff
$p = "wix-global-shell-v1/modules/n1-header-v16.js"
$r = Req "$Base/$Ver/$p" $H
Chk ($r.code -eq 200) "header.js 200"
Chk ("$($r.headers['Content-Type'])" -match "application/javascript") "header.js MIME"
Chk ($r.headers.ContainsKey('Access-Control-Allow-Origin')) "header.js CORS"
Chk ($r.headers.ContainsKey('ETag')) "header.js ETag"
Chk ("$($r.headers['X-Content-Type-Options'])" -match "nosniff") "nosniff"
$etag = "$($r.headers['ETag'])"

# 2) OPTIONS 204
$r = Req "$Base/$Ver/$p" $H "OPTIONS"
Chk ($r.code -eq 204) "OPTIONS 204"

# 3) 304 If-None-Match
$r = Req "$Base/$Ver/$p" (@{ Origin=$Origin; 'If-None-Match'=$etag })
Chk ($r.code -eq 304) "304 If-None-Match"

# 4) opsiyonel <sha>/ aynı içerik
$a = (Req "$Base/$Ver/$p" $H).content
$b = (Req "$Base/$Ver/deadbeefdeadbeefdeadbeef/$p" $H).content
Chk ($a -eq $b -and $a.Length -gt 0) "opsiyonel sha aynı içerik"

# 5) Range 206 + Content-Range
$bin = "wix-v647/media/ronin-Bd-v67-a.bin"
$r = Req "$Base/$Ver/$bin" (@{ Origin=$Origin; Range='bytes=0-1023' })
Chk ($r.code -eq 206) "Range 206"
Chk ("$($r.headers['Content-Range'])" -match '^bytes 0-1023/\d+$') "Content-Range biçim"
Chk ("$($r.headers['Accept-Ranges'])" -match "bytes") "Accept-Ranges"

# 6) 416 karşılanamaz
$r = Req "$Base/$Ver/$bin" (@{ Origin=$Origin; Range='bytes=999999999-' })
Chk ($r.code -eq 416) "416 karşılanamaz range"

# 7) 404 olmayan + kötü uzantı + gizli
Chk ((Req "$Base/$Ver/olmayan-xyz.js" $H).code -eq 404) "olmayan 404"
Chk ((Req "$Base/$Ver/wix-global-shell-v1/x.php" $H).code -eq 404) "kötü uzantı 404"

# 8) rollback varsayılan kapalı
Chk ((Req "$Base/rollback-v22/$p" $H).code -eq 404) "rollback varsayılan kapalı"

# 9) SHA-256 manifest bütünlük
Write-Host "== SHA-256 bütünlük (manifest: $Base/$Ver/manifest.json)"
$tmp = Join-Path $env:TEMP "n1verify"; New-Item -ItemType Directory -Force -Path $tmp | Out-Null
$manFile = Join-Path $tmp "manifest.json"
Invoke-WebRequest -Uri "$Base/$Ver/manifest.json" -OutFile $manFile -UseBasicParsing
$man = Get-Content $manFile -Raw | ConvertFrom-Json
$n = 0; $bad = 0
foreach ($rel in $man.files.PSObject.Properties.Name) {
  if ($rel -eq "manifest.json") { continue }
  $want = $man.files.$rel.sha256
  $out = Join-Path $tmp "f.bin"
  try { Invoke-WebRequest -Uri "$Base/$Ver/$rel" -OutFile $out -UseBasicParsing } catch { Write-Host "  İNDİRİLEMEDİ: $rel" -ForegroundColor Red; $bad++; continue }
  $got = (Get-FileHash -Algorithm SHA256 -Path $out).Hash.ToLower()
  if ($got -ne $want) { Write-Host "  BÜTÜNLÜK KALDI: $rel" -ForegroundColor Red; $bad++ }
  $n++
}
Chk ($bad -eq 0) "SHA-256 bütünlük ($n dosya)"
Write-Host "  $n dosya kontrol edildi, $bad hatalı"
Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "== SONUÇ: $pass geçti, $fail kaldı" -ForegroundColor $(if ($fail -eq 0) {"Green"} else {"Red"})
if ($fail -gt 0) { exit 1 }
