/**
 * migrate-product-details.js
 *
 * Reads product detail data from public/data/product-details.json and
 * patches each matching Payload product with structured fields:
 *   - specifications (array)
 *   - applicationDescription (text)
 *   - constructionDetails (array of key/value)
 *   - technicalData (array of key/value)
 *   - productDetailTableData (array of label/value — column headers + JSON row)
 *
 * Run from VPS:
 *   node /var/www/DallasTrading/payload/scripts/migrate-product-details.js
 */

const path = require('path');
const fs   = require('fs');

const BASE_URL = process.env.PAYLOAD_URL     || 'http://localhost:3002';
const EMAIL    = process.env.PAYLOAD_EMAIL   || 'admin@dallastrading.net';
const PASSWORD = process.env.PAYLOAD_PASSWORD|| 'Admin123456';

const ROOT         = path.resolve(__dirname, '../../');
const DETAILS_FILE = path.join(ROOT, 'public/data/product-details.json');

// ─── Helpers ─────────────────────────────────────────────────────────────────

function mapSpecifications(rawSpecs) {
  if (!rawSpecs || !rawSpecs.length) return [];
  return rawSpecs.map(s => ({
    extraSpec:     (s.extraSpec     || []).map(t => ({ text: t })),
    specification: (s.specification || []).map(t => ({ text: t })),
  }));
}

function mapDescription(rawDesc) {
  // description is an array of objects; we merge all entries
  let application     = '';
  const construction  = [];
  const technical     = [];

  for (const entry of (rawDesc || [])) {
    for (const [key, val] of Object.entries(entry)) {
      if (key === '*Application') {
        application = val || '';
      } else if (key === '*Construction') {
        for (const [k, v] of Object.entries(val || {})) {
          construction.push({ key: k, value: String(v) });
        }
      } else if (key === '*TechnicalData') {
        for (const [k, v] of Object.entries(val || {})) {
          technical.push({ key: k, value: String(v) });
        }
      }
      // ignore unknown keys (title-only lines like "THW Product Description :")
    }
  }

  return { application, construction, technical };
}

function mapTableData(rawTable) {
  // productDetailTableData is an array of row objects with dynamic keys.
  // We store each row as a JSON string in the value field, label = row index.
  if (!rawTable || !rawTable.length) return [];
  // Extract column headers from first row
  const headers = Object.keys(rawTable[0]);
  const rows = [];
  // First entry: headers line
  rows.push({ label: '__headers__', value: JSON.stringify(headers) });
  // Remaining: data rows
  for (const row of rawTable) {
    rows.push({ label: '', value: JSON.stringify(headers.map(h => row[h] ?? '')) });
  }
  return rows;
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  const details = JSON.parse(fs.readFileSync(DETAILS_FILE, 'utf8'));

  // 1. Login
  console.log(`\nLogging in as ${EMAIL}...`);
  const loginRes = await fetch(`${BASE_URL}/api/users/login`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  if (!loginRes.ok) { console.error('Login failed:', await loginRes.text()); process.exit(1); }
  const { token } = await loginRes.json();
  console.log('Login successful.\n');

  const headers = { 'Content-Type': 'application/json', Authorization: `JWT ${token}` };

  // 2. Fetch all products from Payload
  const prodRes = await fetch(`${BASE_URL}/api/products?limit=200&depth=0`, { headers });
  const { docs: products } = await prodRes.json();
  console.log(`Found ${products.length} products in Payload.\n`);

  let updated = 0, skipped = 0, failed = 0;

  // 3. For each detail entry, find matching product by slug and PATCH
  for (const detail of details) {
    const slug = detail.id;
    const product = products.find(p => p.slug === slug);

    if (!product) {
      console.log(`  [SKIP] No product found with slug "${slug}"`);
      skipped++;
      continue;
    }

    const { application, construction, technical } = mapDescription(detail.description);
    const specifications     = mapSpecifications(detail.Specification);
    const productDetailTableData = mapTableData(detail.productDetailTableData);

    const payload = {
      specifications,
      applicationDescription:   application,
      constructionDetails:      construction,
      technicalData:            technical,
      productDetailTableData,
    };

    process.stdout.write(`  Patching "${slug}"... `);
    const patchRes = await fetch(`${BASE_URL}/api/products/${product.id}`, {
      method:  'PATCH',
      headers,
      body:    JSON.stringify(payload),
    });

    if (patchRes.ok) {
      console.log('done ✓');
      updated++;
    } else {
      const err = await patchRes.json().catch(() => ({}));
      console.log(`FAILED — ${err?.errors?.[0]?.message || patchRes.status}`);
      failed++;
    }
  }

  console.log(`\n─────────────────────────────────────────────`);
  console.log(`Updated: ${updated}  |  Skipped: ${skipped}  |  Failed: ${failed}`);
  console.log(`─────────────────────────────────────────────\n`);
}

main().catch(e => { console.error(e); process.exit(1); });
