#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
d=$(mktemp -d /tmp/invite.XXXXXXXX)
initdb -D "$d/db" -A trust >/dev/null
pg_ctl -D "$d/db" -o "-k $d -h ''" -l "$d/log" start
trap 'pg_ctl -D "$d/db" stop; rm -f src/.check.mjs' EXIT
node_modules/.bin/esbuild src/payload.config.ts --bundle --packages=external --platform=node --format=esm --outfile=src/.check.mjs
DATABASE_URI="postgres://localhost/postgres?host=$d" PAYLOAD_SECRET=test-only RESEND_API_KEY=fake RESEND_FROM_EMAIL=test@example.org PAYLOAD_PUBLIC_SERVER_URL=https://cms.example.org node scripts/test-invites.mjs
