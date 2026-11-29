#!/usr/bin/env bash
# R2 yükleme ZIP'ini yeniden üretir (v1/ + rollback-v22/). Önce build.mjs çalıştırılmış olmalı.
set -e
cd "$(dirname "$0")/.."
WB="https://1n-production-assets.app-309.workers.dev"
node build/build.mjs --release v1 --prod-base "$WB/v1" >/dev/null
node build/build.mjs --release rollback-v22 --mode rollback --prod-base "$WB/rollback-v22" >/dev/null
mkdir -p package; rm -f package/1n-production-assets-r2.zip
( cd dist && zip -q -r -X ../package/1n-production-assets-r2.zip v1 rollback-v22 -x '*/manifest.json' )
echo "ZIP: package/1n-production-assets-r2.zip ($(du -h package/1n-production-assets-r2.zip|cut -f1), $(unzip -l package/1n-production-assets-r2.zip|tail -1|awk '{print $2}') dosya)"
