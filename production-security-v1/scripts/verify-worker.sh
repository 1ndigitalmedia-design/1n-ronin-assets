#!/usr/bin/env bash
# 1N Production Asset Gateway doğrulama — SİZİN ortamınızda çalıştırın (Worker'a erişimi olan).
# R2'ye ZIP yüklendikten SONRA: bash verify-worker.sh
# Gereksinim: curl, sha256sum, jq (yoksa manifest kontrolü atlanır)
set -u
BASE="${1:-https://1n-production-assets.app-309.workers.dev}"
VER="${2:-v1}"
ORIGIN="https://www.reklam1n.com"
MAN="$(dirname "$0")/../dist/v1/manifest.json"
pass=0; fail=0
chk(){ if [ "$1" = "$2" ]; then pass=$((pass+1)); else fail=$((fail+1)); echo "  KALDI: $3 (beklenen '$2' geldi '$1')"; fi; }
echo "== Gateway: $BASE/$VER"
# 0) kök sürüm banner
banner=$(curl -s "$BASE/"); chk "$banner" "1N DIGITAL MEDIA | Production Asset Gateway V1.2.1" "kök banner sürümü"
# 1) OPTIONS preflight
code=$(curl -s -o /dev/null -w '%{http_code}' -X OPTIONS -H "Origin: $ORIGIN" -H "Access-Control-Request-Method: GET" "$BASE/$VER/wix-global-shell-v1/modules/n1-header-v16.js")
chk "$code" "204" "OPTIONS preflight 204"
# 2) temel JS: 200 + MIME + CORS + ETag
H=$(curl -s -D - -o /tmp/n1a.js -H "Origin: $ORIGIN" "$BASE/$VER/wix-global-shell-v1/modules/n1-header-v16.js")
chk "$(echo "$H"|grep -ic '^HTTP.*200')" "1" "header.js 200"
chk "$(echo "$H"|grep -ic 'content-type: application/javascript')" "1" "header.js MIME js"
chk "$(echo "$H"|grep -ic 'access-control-allow-origin')" "1" "header.js CORS"
chk "$(echo "$H"|grep -ic 'etag:')" "1" "header.js ETag"
# 3) MIME çeşitleri
for pair in "wix-studyo-v1/site/n1-inner-responsive-v6.css:text/css" "wix-v647/media/ronin-v67-poster-Bd.webp:image/webp" "wix-home-v656/media/ronin-m5-poster.webp:image/webp"; do
  p="${pair%%:*}"; want="${pair##*:}"; ct=$(curl -s -D - -o /dev/null -H "Origin: $ORIGIN" "$BASE/$VER/$p" | grep -i '^content-type:' | head -1 | tr -d '\r' | awk '{print $2}' | cut -d';' -f1)
  chk "$ct" "$want" "MIME $p"
done
# 4) Range (byte-serve) — .bin ve .mp4
for p in "wix-v647/media/ronin-Bd-v67-a.bin" "wix-home-v656/media/ronin-m5-film.mp4"; do
  H=$(curl -s -D - -o /dev/null -r 0-1023 -H "Origin: $ORIGIN" "$BASE/$VER/$p")
  chk "$(echo "$H"|grep -ic '^HTTP.*206')" "1" "Range 206 $p"
  chk "$(echo "$H"|grep -ic 'content-range: bytes 0-1023')" "1" "Content-Range $p"
  chk "$(echo "$H"|grep -ic 'accept-ranges: bytes')" "1" "Accept-Ranges $p"
done
# 6b) 416 karşılanamaz range
code=$(curl -s -o /dev/null -w '%{http_code}' -r 999999999- "$BASE/$VER/wix-v647/media/ronin-Bd-v67-a.bin"); chk "$code" "416" "416 karşılanamaz range"
# 6c) rollback varsayılan KAPALI (404)
code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/rollback-v22/wix-global-shell-v1/modules/n1-header-v16.js"); chk "$code" "404" "rollback varsayılan kapalı 404"
# 6d) gizli dosya / kötü uzantı
chk "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/$VER/wix-global-shell-v1/.gizli")" "404" "gizli dosya 404"
chk "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/$VER/wix-global-shell-v1/x.php")" "404" "kötü uzantı 404"
# 5) Edge cache: iki istek, ikincisi HIT olmalı
curl -s -o /dev/null "$BASE/$VER/wix-global-shell-v1/modules/n1-header-v16.js"
cf2=$(curl -s -D - -o /dev/null "$BASE/$VER/wix-global-shell-v1/modules/n1-header-v16.js" | grep -i 'cf-cache-status\|^age:' | tr -d '\r')
echo "  edge cache 2. istek: ${cf2:-(cf-cache-status yok; Worker caches.default kullanıyorsa HIT bekleyin)}"
# 6) Opsiyonel SHA yolu: /v1/<sha>/<path> aynı içeriği vermeli
a=$(curl -s "$BASE/$VER/wix-global-shell-v1/modules/n1-header-v16.js" | sha256sum | cut -d' ' -f1)
b=$(curl -s "$BASE/$VER/deadbeefdeadbeefdeadbeefdeadbeefdeadbeef/wix-global-shell-v1/modules/n1-header-v16.js" | sha256sum | cut -d' ' -f1)
chk "$a" "$b" "opsiyonel <sha>/ yolu aynı içerik"
# 7) 404
code=$(curl -s -o /dev/null -w '%{http_code}' "$BASE/$VER/olmayan-dosya-xyz.js"); chk "$code" "404" "olmayan dosya 404"
# 8) SHA-256 bütünlük (manifest ile) — jq varsa
if command -v jq >/dev/null && [ -f "$MAN" ]; then
  echo "== SHA-256 bütünlük (manifest: $MAN)"
  n=0
  for rel in $(jq -r '.files|keys[]' "$MAN"); do
    [ "$rel" = "manifest.json" ] && continue
    want=$(jq -r --arg k "$rel" '.files[$k].sha256' "$MAN")
    got=$(curl -s "$BASE/$VER/$rel" | sha256sum | cut -d' ' -f1)
    if [ "$want" = "$got" ]; then pass=$((pass+1)); else fail=$((fail+1)); echo "  BÜTÜNLÜK KALDI: $rel"; fi
    n=$((n+1))
  done
  echo "  $n dosya bütünlük kontrol edildi"
else echo "== SHA-256 bütünlük atlandı (jq/manifest yok)"; fi
echo "== SONUÇ: $pass geçti, $fail kaldı"
