#!/bin/bash
set -euo pipefail
umask 077
root=${BACKUP_ROOT:-/var/backups/dallas-trading}
app=${APP_DIR:-/var/www/DallasTrading}
db=${DB_NAME:-dallas_payload}
[[ "$root" == /* && "$root" != / && ! -L "$root" ]]
mkdir -p "$root"
[[ -O "$root" && ! -L "$root" ]]
if (( EUID == 0 )); then
  [[ "$root" == /var/backups/dallas-trading ]] || exit 1
  chmod 700 "$root"
fi
[[ -d "$app/payload/media" && ! -L "$app/payload/media" ]]
work=$(mktemp -d "$root/.partial.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
cd "$work"
if (( EUID == 0 )); then
  (cd / && runuser -u postgres -- pg_dump -Fc "$db") >database.dump
else
  pg_dump -Fc "$db" >database.dump
fi
pg_restore --file=/dev/null database.dump
tar -C "$app/payload" -czf media.tar.gz media
tar -tzf media.tar.gz >/dev/null
git -C "$app" rev-parse HEAD >revision
if command -v sha256sum >/dev/null; then hash=(sha256sum); else hash=(shasum -a 256); fi
"${hash[@]}" database.dump media.tar.gz revision >SHA256SUMS
"${hash[@]}" -c SHA256SUMS
touch .verified
cd "$root"
dest="snapshot-$(date -u +%Y%m%dT%H%M%SZ)-${work##*.}"
mv "$work" "$dest"
trap - EXIT
echo "Verified $root/$dest"
# Keep the latest 14 successful runs. Unrelated directories are never rotated.
export LC_ALL=C
snapshots=()
for dir in snapshot-????????T??????Z-????????; do
  [[ -d "$dir" && ! -L "$dir" && -f "$dir/.verified" ]] && snapshots+=("$dir")
done
for ((i=0; i<${#snapshots[@]}-14; i++)); do
  [[ "${snapshots[i]}" == "$dest" ]] || rm -rf -- "${snapshots[i]}"
done
