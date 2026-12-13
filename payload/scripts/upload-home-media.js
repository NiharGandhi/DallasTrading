/**
 * upload-home-media.js
 *
 * Uploads all home page image assets to Payload Media and prints the
 * resulting URLs — paste those into seed-puck-layouts.js before running it.
 *
 * Run from VPS:
 *   node /var/www/DallasTrading/payload/scripts/upload-home-media.js
 */

const path = require('path');
const fs   = require('fs');
const FormData = require('form-data');

const BASE_URL = process.env.PAYLOAD_URL     || 'http://localhost:3002';
const EMAIL    = process.env.PAYLOAD_EMAIL   || 'admin@dallastrading.net';
const PASSWORD = process.env.PAYLOAD_PASSWORD|| 'Admin123456';

// Paths are relative to /var/www/DallasTrading on the VPS
const ROOT = path.resolve(__dirname, '../../');

const IMAGES = [
  { key: 'carousel1',    file: 'src/images/carousel1.jpg' },
  { key: 'carousel2',    file: 'src/images/carousel2.webp' },
  { key: 'carousel3',    file: 'src/images/carousel3.jpg' },
  { key: 'tribute',      file: 'src/modules/home-page/tribute/dr_robert_ehrlich.jpeg' },
  { key: 'product1',     file: 'src/images/industrial_plugs_and_sockets.png' },
  { key: 'product2',     file: 'src/images/flexible-conduit-accessories.png' },
  { key: 'product3',     file: 'src/images/cable-termination-kit.png' },
  { key: 'product4',     file: 'src/images/TSJ-SC.jpeg' },
];

async function main() {
  // 1. Login
  console.log(`\nLogging in as ${EMAIL}...`);
  const loginRes = await fetch(`${BASE_URL}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  if (!loginRes.ok) { console.error('Login failed:', await loginRes.text()); process.exit(1); }
  const { token } = await loginRes.json();
  console.log('Login successful.\n');

  const results = {};

  // 2. Upload each image
  for (const { key, file } of IMAGES) {
    const fullPath = path.join(ROOT, file);
    if (!fs.existsSync(fullPath)) {
      console.log(`  [SKIP] File not found: ${fullPath}`);
      results[key] = null;
      continue;
    }

    // Check if already uploaded (by filename)
    const filename = path.basename(fullPath);
    const checkRes = await fetch(
      `${BASE_URL}/api/media?where[filename][equals]=${encodeURIComponent(filename)}&limit=1`,
      { headers: { Authorization: `JWT ${token}` } }
    );
    const checkData = await checkRes.json();
    if (checkData.docs && checkData.docs.length > 0) {
      const existing = checkData.docs[0];
      const url = existing.url || `${BASE_URL}${existing.filename ? '/media/' + existing.filename : ''}`;
      console.log(`  [EXISTS] ${key}: ${url}`);
      results[key] = url;
      continue;
    }

    // Upload
    process.stdout.write(`  Uploading ${key} (${filename})... `);
    const form = new FormData();
    form.append('file', fs.createReadStream(fullPath), filename);

    const uploadRes = await fetch(`${BASE_URL}/api/media`, {
      method: 'POST',
      headers: { Authorization: `JWT ${token}`, ...form.getHeaders() },
      body: form,
    });

    if (!uploadRes.ok) {
      const err = await uploadRes.text();
      console.log(`FAILED — ${err}`);
      results[key] = null;
      continue;
    }

    const { doc } = await uploadRes.json();
    const url = doc.url || `${BASE_URL}/media/${doc.filename}`;
    console.log(`done ✓  → ${url}`);
    results[key] = url;
  }

  // 3. Print summary to paste into seed script
  console.log('\n─────────────────────────────────────────────────────────');
  console.log('Copy these URLs into seed-puck-layouts.js:\n');
  console.log('const CAROUSEL_IMG_1 =', JSON.stringify(results.carousel1  || '') + ';');
  console.log('const CAROUSEL_IMG_2 =', JSON.stringify(results.carousel2  || '') + ';');
  console.log('const CAROUSEL_IMG_3 =', JSON.stringify(results.carousel3  || '') + ';');
  console.log('const TRIBUTE_PHOTO  =', JSON.stringify(results.tribute    || '') + ';');
  console.log('const PRODUCT_IMG_1  =', JSON.stringify(results.product1   || '') + ';');
  console.log('const PRODUCT_IMG_2  =', JSON.stringify(results.product2   || '') + ';');
  console.log('const PRODUCT_IMG_3  =', JSON.stringify(results.product3   || '') + ';');
  console.log('const PRODUCT_IMG_4  =', JSON.stringify(results.product4   || '') + ';');
  console.log('─────────────────────────────────────────────────────────\n');
}

main().catch((e) => { console.error(e); process.exit(1); });
