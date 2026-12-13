'use strict';

/**
 * Milestone 4 — Image Migration
 * Uploads all product category and product images to Strapi media library,
 * then links them to their respective records.
 *
 * Usage:
 *   STRAPI_URL=https://cms.dallastrading.net API_TOKEN=<token> node scripts/migrate-images.js
 *
 * Requires Node 18+ (uses built-in fetch + FormData + Blob).
 */

const fs = require('fs');
const path = require('path');

const STRAPI_URL = process.env.STRAPI_URL || 'http://localhost:1337';
const API_TOKEN = process.env.API_TOKEN;

if (!API_TOKEN) {
  console.error('ERROR: API_TOKEN env variable is required.');
  process.exit(1);
}

const ROOT = path.join(__dirname, '..', '..');
const CAT_IMAGES_DIR = path.join(ROOT, 'src/store/products-category/productsCategoryImages');
const PROD_IMAGES_DIR = path.join(ROOT, 'src/store/products/productsImages');

// ── image key → filename maps (from the TS image map files) ──────────────────

const CAT_IMAGE_FILES = {
  Industrial_Fans: 'industrial_fan.png',
  PVC_Conduits: 'pvc_conduits.png',
  Cables: 'cables.png',
  Cable_Ties: 'cable_ties.png',
  Wires: 'wire.png',
  Jointing_Kit: 'cable-termination-kit.jpg',
  Industrial_Plugs: 'industrial_plugs_and_sockets.jpg',
  High_Voltage_Connectors: 'high_voltage_connectors.png',
  Industrial_Cable_Glands: 'industrial_cable_glands.jpg',
  Industrial_Cable_Lugs_And_Connectors: 'cable-lugs-connectors.jpg',
  Cable_Management_System: 'cable-management-system.jpg',
  FlexibleRigid_Conduit_And_Accessories: 'flexible-conduit-accessories.jpg',
  Switchgear_Accessories: 'hanger-switchgear.jpg',
  Switchgear_Assembly: 'Switchgear-Assembly.png',
  Wiring_Devices: 'wire-accessories.jpg',
  GI_Boxes: 'switch-socket-box.jpg',
  Scotch_Tapes_And_Mastics: 'scotch-33-tape.jpg',
  Laser_Marking_Machine: 'laser-printer-machine.png',
  Resin_Jointing_Kits: 'TSJ-SC.png',
};

const PROD_IMAGE_FILES = {
  A1A2_Cable_Gland: 'a1-a2-cable-gland.jpg',
  A1A2_Cable_Glands: 'a2-cable-glands.jpg',
  BW_Cable_Gland: 'bw-cable-gland.jpg',
  BW_Cable_Glands: 'bw-cable-gland1.jpg',
  CW_Cable_Gland: 'cw-cable-glands.jpg',
  CW_Cable_Glands: 'cw-cable-glands1.jpg',
  E1W_Cable_Gland: 'cw-cable-glands.jpg',
  E1W_Cable_Glands: 'cw-cable-glands1.jpg',
  Armoured_Cables: 'armoured-cables.jpg',
  Control_Cables: 'control-cables.jpg',
  Multi_Conductor: 'multi-conductor-sheilded-cables.jpg',
  Rubber_Cable: 'rubber-cables-ho7rnf.jpg',
  Panel_Wire: 'panel-wire.jpg',
  PVC_Flexible_Wire: 'pvc-flexible-wire.jpg',
  Building_Wire: 'building-wire.jpg',
  M_LV_Resin_Joint_Kit: '3M-LV-Resin-Joint-Kit-technical.jpg',
  LV_3M_Cold_Shrink_Straight_Cable_Joint: 'lv-3m-cold-shrink-straight-cable-joints.jpg',
  Heat_Shrink_Termination: 'heat-shrink-terminal.jpg',
  M_Wire_Pulling_Lubricant: '3m-wire-pulling-lubricant.jpg',
  Cold_Shrink_Termination: 'cold-shrink-termination.jpg',
  Heat_Shrink_Accessories: 'heat-shrink-kit.jpg',
  Nylon_Cable_Tie: '3m-Cable-Tie.jpg',
  Industrial_Plug_And_Socket: 'industrial-plug.png',
  DS4_High_Current_Connectors: 'Pf.jpg',
  DX_Metal_Decontactor: 'dx-metal-decontactor.jpg',
  PF_High_Current_Plugs_and_Socket_Outlets: 'pf-high-current-plugs-and-socket-outlets.jpg',
  Single_Pole_Power_Connectors: 'single-pole-power-connector.jpg',
  Cable_Ladder: 'swifts-cable-ladder-cable-management-legrand.jpg',
  Cable_Tray: 'swiftclip-hero-with-cgi-vide.jpg',
  Flexible_Conduit_And_Accessories: 'flexible-conduit-accessories.jpg',
  Rigid_Conduit_And_Accessories: 'rigid-conduit-accessories.jpg',
  PVC_Conduits: 'conduit-system-round-conduit-fitting.png',
  Switchgear_Accessories: 'switchgear-accessories.jpg',
  Switchgear_Accessories1: 'hanger-switchgear.jpg',
  Switchgear_Assembly: 'fedder-distribution.jpg',
  Industrial_Fans: 'dallas-industrial-fan.png',
  Laser_Marking_Machine: 'lasar-marketing-system.jpg',
  Arteor: 'Arteor.jpg',
  Belanko: 'Belanko.jpg',
  Mallia: 'Mallia.jpg',
  Plexo: 'plexo.jpg',
  Synergy: 'Synergy.jpg',
  Ceiling_Rose: 'mk-ceiling-rose.jpg',
  Wiring_Devices: 'wiring-device.jpg',
  PCS_Phase_Identification_Tape: 'pcs-identification.jpg',
  Scotch_22_Heavy_Duty_Tape: 'Scotch_22_Heavy_Duty_Tape.jpg',
  Scotch_33_Tape: 'scotch-33-tape.jpg',
  Scotch_35_Tape: 'scotch-35-tape.jpg',
  Scotch_Super_88_All_Weather_Tape: '88-all.jpg',
  Scotch_T2228_Rubber_Mastic_Tape: 'scotch-t2228.jpg',
  Scotch_Vinyl_Mastic_Tape: 'scotch-vinyl-mastic-tape.jpg',
  Scotchfil_Insulation_Putty: 'scotchfil-insulation-putty.jpg',
  GI_Switch_And_Socket_Boxes: 'switch-socket-box.jpg',
  TSJ_SC: 'TSJ-SC.jpeg',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

async function strapiGet(path) {
  const res = await fetch(`${STRAPI_URL}/api/${path}`, {
    headers: { Authorization: `Bearer ${API_TOKEN}` },
  });
  if (!res.ok) throw new Error(`GET ${path} → ${res.status}`);
  return res.json();
}

async function strapiPut(path, data) {
  const res = await fetch(`${STRAPI_URL}/api/${path}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_TOKEN}`,
    },
    body: JSON.stringify({ data }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PUT ${path} → ${res.status}: ${text}`);
  }
  return res.json();
}

async function uploadImage(filePath, altText) {
  const buffer = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mimeMap = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.gif': 'image/gif', '.webp': 'image/webp' };
  const mime = mimeMap[ext] || 'application/octet-stream';

  const form = new FormData();
  form.append('files', new Blob([buffer], { type: mime }), path.basename(filePath));
  form.append('fileInfo', JSON.stringify({ alternativeText: altText }));

  const res = await fetch(`${STRAPI_URL}/api/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${API_TOKEN}` },
    body: form,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Upload ${path.basename(filePath)} → ${res.status}: ${text}`);
  }
  const json = await res.json();
  return json[0].id;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// ── Category image migration ──────────────────────────────────────────────────

async function migrateCategories() {
  console.log('\n── Product Categories ──────────────────────────────────────');

  const catJson = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'public/data/products-category.json'), 'utf8')
  );
  // Build title → imageKey map from JSON
  const titleToKey = {};
  catJson.forEach((c) => { titleToKey[c.title] = c.image; });

  const { data: categories } = await strapiGet(
    'product-categories?pagination[pageSize]=100&populate=image'
  );

  for (const cat of categories) {
    const { id, attributes: a } = cat;

    // Skip if already has an image
    if (a.image?.data) {
      console.log(`  ✓ skip  [${id}] ${a.title} — already has image`);
      continue;
    }

    const imageKey = titleToKey[a.title];
    if (!imageKey) {
      console.log(`  ⚠ skip  [${id}] ${a.title} — no image key in JSON`);
      continue;
    }

    const filename = CAT_IMAGE_FILES[imageKey];
    if (!filename) {
      console.log(`  ⚠ skip  [${id}] ${a.title} — unknown key: ${imageKey}`);
      continue;
    }

    const filePath = path.join(CAT_IMAGES_DIR, filename);
    if (!fs.existsSync(filePath)) {
      console.log(`  ⚠ skip  [${id}] ${a.title} — file not found: ${filename}`);
      continue;
    }

    try {
      const mediaId = await uploadImage(filePath, a.title);
      await strapiPut(`product-categories/${id}`, { image: mediaId });
      console.log(`  ✅ done  [${id}] ${a.title} → ${filename} (media #${mediaId})`);
    } catch (err) {
      console.error(`  ✗ error [${id}] ${a.title}: ${err.message}`);
    }

    await sleep(300);
  }
}

// ── Product image migration ───────────────────────────────────────────────────

async function migrateProducts() {
  console.log('\n── Products ─────────────────────────────────────────────────');

  const prodJson = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'public/data/products.json'), 'utf8')
  );
  // Build title → imageKey map from JSON
  const titleToKey = {};
  prodJson.forEach((p) => { titleToKey[p.title] = p.image; });

  let page = 1;
  let allProducts = [];
  while (true) {
    const { data, meta } = await strapiGet(
      `products?pagination[pageSize]=100&pagination[page]=${page}&populate=image`
    );
    allProducts = allProducts.concat(data);
    if (page >= meta.pagination.pageCount) break;
    page++;
  }

  console.log(`  Found ${allProducts.length} products in Strapi`);

  for (const prod of allProducts) {
    const { id, attributes: a } = prod;

    // Skip if already has an image
    if (a.image?.data) {
      console.log(`  ✓ skip  [${id}] ${a.name} — already has image`);
      continue;
    }

    const imageKey = titleToKey[a.name];
    if (!imageKey) {
      console.log(`  ⚠ skip  [${id}] ${a.name} — no image key in JSON`);
      continue;
    }

    const filename = PROD_IMAGE_FILES[imageKey];
    if (!filename) {
      console.log(`  ⚠ skip  [${id}] ${a.name} — unknown key: ${imageKey}`);
      continue;
    }

    const filePath = path.join(PROD_IMAGES_DIR, filename);
    if (!fs.existsSync(filePath)) {
      console.log(`  ⚠ skip  [${id}] ${a.name} — file not found: ${filename}`);
      continue;
    }

    try {
      const mediaId = await uploadImage(filePath, a.name);
      await strapiPut(`products/${id}`, { image: mediaId });
      console.log(`  ✅ done  [${id}] ${a.name} → ${filename} (media #${mediaId})`);
    } catch (err) {
      console.error(`  ✗ error [${id}] ${a.name}: ${err.message}`);
    }

    await sleep(300);
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`Strapi: ${STRAPI_URL}`);
  await migrateCategories();
  await migrateProducts();
  console.log('\n✅ Migration complete.');
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
