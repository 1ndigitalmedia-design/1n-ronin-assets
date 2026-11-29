#!/usr/bin/env bash
# 1N geri yüklenebilir yedek: erişilebilir geçmiş + dallar tek bundle dosyasında.
# Kullanım: bash production-security-v1/scripts/backup.sh [hedef_dizin]
set -e
OUT="${1:-$HOME/1n-backups}"; mkdir -p "$OUT"
TS=$(date +%Y%m%d-%H%M%S); BUN="$OUT/1n-ronin-assets-$TS.bundle"
cd "$(git rev-parse --show-toplevel)"
git bundle create "$BUN" --branches HEAD
echo "Bundle: $BUN ($(du -h "$BUN"|cut -f1))"
git bundle verify "$BUN"
T=$(mktemp -d); git clone -q "$BUN" "$T/restore"
echo "Geri yükleme OK: $(git -C "$T/restore" ls-files | wc -l) dosya, HEAD $(git -C "$T/restore" log --oneline -1 | cut -c1-40)"
rm -rf "$T"
echo "NOT: bundle'ı kalıcı/çevrim dışı bir yere kopyalayın. Scratchpad efemerdir."
