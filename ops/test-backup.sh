#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
(( EUID != 0 )) || exit 1
d=$(mktemp -d /tmp/dallasbackup.XXXXXXXX)
initdb -D "$d/db" -A trust >/dev/null
pg_ctl -D "$d/db" -o "-k $d -h ''" -l "$d/log" start
trap 'pg_ctl -D "$d/db" stop; rm -rf -- "$d"' EXIT
export PGHOST="$d" DB_NAME=postgres BACKUP_ROOT="$d/copies" APP_DIR="$d/site"
unset PGSERVICE PGHOSTADDR
mkdir -p "$APP_DIR/payload/media" "$BACKUP_ROOT"
echo sample >"$APP_DIR/payload/media/sample"
git -C "$APP_DIR" init -q
git -C "$APP_DIR" -c user.name=Test -c user.email=test@example.org commit -qm fixture --allow-empty
psql -X -d postgres -v ON_ERROR_STOP=1 -c "create table fixture (id integer); insert into fixture values(42)"
for day in {1..14}; do
  i=$(printf "%02d" "$day")
  dir="$BACKUP_ROOT/snapshot-200001${i}T023000Z-abcdefgh"
  mkdir "$dir"; touch "$dir/.verified"
done
bash ops/backup.sh
test "$(find "$BACKUP_ROOT" -name .verified | wc -l)" -eq 14
snapshot=$(ls -d "$BACKUP_ROOT"/snapshot-* | tail -1)
createdb restored
pg_restore --exit-on-error -d restored "$snapshot/database.dump"
test "$(psql -X -At -d restored -c 'SELECT id FROM fixture')" = 42
tar -C "$d" -xzf "$snapshot/media.tar.gz"
cmp "$d/media/sample" "$APP_DIR/payload/media/sample"
if DB_NAME=no_such_database bash ops/backup.sh 2>/dev/null; then exit 1; fi
test "$(find "$BACKUP_ROOT" -name .verified | wc -l)" -eq 14
test -f "$snapshot/.verified"
echo 'Restore, retention and failed dump checks passed'
