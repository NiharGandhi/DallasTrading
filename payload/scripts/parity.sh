#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
config=$(mktemp src/catalogue-XXXXXXXX)
trap 'rm -f "$config" "$config.mjs"' EXIT
node_modules/.bin/esbuild src/payload.config.ts --bundle --packages=external --platform=node --format=esm --outfile="$config.mjs"
CONFIG_FILE="./$config.mjs" NODE_ENV=production node --env-file=.env --input-type=module - "$@" <<'JS'
import { getPayload } from 'payload'
import { parity } from "./scripts/parity.mjs"
const {default:config}=await import(process.env.CONFIG_FILE)
const payload=await getPayload({config})
try { await parity(payload,process.argv[2]==='--apply') }
finally { await payload.destroy() }
process.exit(0)
JS
