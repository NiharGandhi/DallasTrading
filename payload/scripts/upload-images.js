#!/usr/bin/env node
/**
 * Upload images to Payload CMS Media collection and link them to records.
 * Run from project root: node payload/scripts/upload-images.js
 *
 * Uploads:
 *  - public/Dallas_logo.png  → site logo
 *  - public/news/**\/*.jpeg  → linked to News articles as gallery images
 *  - src/images/*.png/jpg    → product / category images
 */

import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../../')

const BASE_URL = process.env.PAYLOAD_URL || 'https://cms.dallastrading.net'
const EMAIL = process.env.PAYLOAD_EMAIL || 'admin@dallastrading.net'
const PASSWORD = process.env.PAYLOAD_PASSWORD || 'Admin123456'

// ── Auth ──────────────────────────────────────────────────────────────────────

async function login() {
  const res = await fetch(`${BASE_URL}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  const data = await res.json()
  if (!data.token) throw new Error('Login failed: ' + JSON.stringify(data))
  console.log('✓ Logged in')
  return data.token
}

// ── Upload one file ───────────────────────────────────────────────────────────

async function uploadFile(token, filePath, altText = '') {
  const filename = path.basename(filePath)
  const bytes = fs.readFileSync(filePath)
  const blob = new Blob([bytes])
  const form = new FormData()
  form.append('file', blob, filename)
  if (altText) form.append('alt', altText)

  const res = await fetch(`${BASE_URL}/api/media`, {
    method: 'POST',
    headers: { Authorization: `JWT ${token}` },
    body: form,
  })
  const data = await res.json()
  if (!res.ok) {
    console.warn(`  ⚠ Failed to upload ${filename}: ${data?.message || res.status}`)
    return null
  }
  return data.doc || data
}

// ── Get all docs ──────────────────────────────────────────────────────────────

async function getAll(token, collection) {
  const res = await fetch(`${BASE_URL}/api/${collection}?limit=200`, {
    headers: { Authorization: `JWT ${token}` },
  })
  const data = await res.json()
  return data.docs || []
}

async function patch(token, collection, id, body) {
  const res = await fetch(`${BASE_URL}/api/${collection}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `JWT ${token}` },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) {
    console.warn(`  ⚠ PATCH ${collection}/${id}: ${data?.message || res.status}`)
    return null
  }
  return data.doc || data
}

// ── Upload news images ────────────────────────────────────────────────────────

// Map news article slug → folder name under public/news/
const NEWS_IMAGE_MAP = {
  '3M':          '3M',
  'Barton':      'Barton',
  'PCE':         'PCE',
  'Ramadan2025': 'Ramadan2025',
}

async function uploadNewsImages(token) {
  console.log('\n📰 Uploading news images...')
  const articles = await getAll(token, 'news-articles')

  for (const article of articles) {
    const folder = NEWS_IMAGE_MAP[article.slug]
    if (!folder) {
      console.log(`  skip ${article.slug} (no image folder mapping)`)
      continue
    }

    const folderPath = path.join(ROOT, 'public/news', folder)
    if (!fs.existsSync(folderPath)) {
      console.log(`  skip ${folder} (folder not found)`)
      continue
    }

    const files = fs.readdirSync(folderPath)
      .filter(f => /\.(jpe?g|png|webp)$/i.test(f))
      .sort()

    if (!files.length) continue

    console.log(`  Uploading ${files.length} images for "${article.title}"`)

    // Upload all images
    const uploadedIds = []
    for (const file of files) {
      const doc = await uploadFile(token, path.join(folderPath, file), `${folder} - ${file}`)
      if (doc) {
        uploadedIds.push(doc.id)
        console.log(`    ✓ ${file} → id ${doc.id}`)
      }
    }

    if (!uploadedIds.length) continue

    // Link to news article: mainImage = first, images = all
    await patch(token, 'news-articles', article.id, {
      mainImage: uploadedIds[0],
      images: uploadedIds.map(id => ({ image: id })),
    })
    console.log(`  ✓ Linked ${uploadedIds.length} images to "${article.title}"`)
  }
}

// ── Upload logo ───────────────────────────────────────────────────────────────

async function uploadLogo(token) {
  console.log('\n🏢 Uploading company logo...')
  const logoPath = path.join(ROOT, 'public/Dallas_logo.png')
  if (!fs.existsSync(logoPath)) {
    console.log('  skip (Dallas_logo.png not found)')
    return
  }
  const doc = await uploadFile(token, logoPath, 'Dallas Trading Co. LLC Logo')
  if (doc) {
    console.log(`  ✓ Logo uploaded → id ${doc.id}`)
    // Update site settings with logo id
    await fetch(`${BASE_URL}/api/globals/site-settings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `JWT ${token}` },
      body: JSON.stringify({ headerLogo: doc.id }),
    })
    console.log('  ✓ Logo linked to Site Settings')
  }
}

// ── Upload product/category images from src/images/ ──────────────────────────

// category slug → { dir, file }  (dir is relative to ROOT)
const CATEGORY_IMAGE_MAP = {
  industrial_plugs_and_sockets:            { dir: 'src/images',                             file: 'industrial_plugs_and_sockets.png' },
  flexiblerigid_conduit_and_accessories:   { dir: 'src/images',                             file: 'flexible-conduit-accessories.png' },
  cable_jointing_kit:                      { dir: 'src/images',                             file: 'cable-termination-kit.png' },
  Resin_Jointing_Kits:                     { dir: 'src/images',                             file: 'TSJ-SC.jpeg' },
  industrial_cable_glands:                 { dir: 'src/store/products/productsImages',      file: 'a1-a2-cable-gland.jpg' },
  industrial_cable_lugs_and_connectors:    { dir: 'src/store/products/productsImages',      file: 'a2-cable-glands.jpg' },
  high_voltage_connectors:                 { dir: 'src/store/products/productsImages',      file: 'Pf.jpg' },
  cables:                                  { dir: 'src/store/products/productsImages',      file: 'armoured-cables.jpg' },
  cable_management_system:                 { dir: 'src/store/products/productsImages',      file: 'swifts-cable-ladder-cable-management-legrand.jpg' },
  wires:                                   { dir: 'src/store/products/productsImages',      file: 'panel-wire.jpg' },
  pvc_conduits:                            { dir: 'src/store/products/productsImages',      file: 'conduit-system-round-conduit-fitting.png' },
  cable_ties:                              { dir: 'src/store/products/productsImages',      file: '3m-Cable-Tie.jpg' },
  industrial_fans:                         { dir: 'src/store/products/productsImages',      file: 'dallas-industrial-fan.png' },
  wiring_devices:                          { dir: 'src/store/products/productsImages',      file: 'wiring-device.jpg' },
  switchgear_assembly:                     { dir: 'src/store/products/productsImages',      file: 'fedder-distribution.jpg' },
  switchgear_accessories:                  { dir: 'src/store/products/productsImages',      file: 'switchgear-accessories.jpg' },
  laser_marking_machine:                   { dir: 'src/store/products/productsImages',      file: 'lasar-marketing-system.jpg' },
  gi_boxes:                                { dir: 'src/store/products/productsImages',      file: 'switch-socket-box.jpg' },
  scotch_tapes_and_mastics:               { dir: 'src/store/products/productsImages',      file: 'Scotch_22_Heavy_Duty_Tape.jpg' },
}

async function uploadCategoryImages(token) {
  console.log('\n📦 Uploading category images...')
  const categories = await getAll(token, 'product-categories')

  for (const [slug, { dir, file }] of Object.entries(CATEGORY_IMAGE_MAP)) {
    const cat = categories.find(c => c.slug === slug)
    if (!cat) { console.log(`  skip ${slug} (not in DB)`); continue }
    if (cat.image) { console.log(`  skip ${cat.title} (already has image)`); continue }
    const imgPath = path.join(ROOT, dir, file)
    if (!fs.existsSync(imgPath)) { console.log(`  skip ${file} (not found)`); continue }
    const doc = await uploadFile(token, imgPath, cat.title)
    if (doc) {
      await patch(token, 'product-categories', cat.id, { image: doc.id })
      console.log(`  ✓ ${cat.title} → ${file}`)
    }
  }
}

// ── Upload partner logos ──────────────────────────────────────────────────────

const PARTNER_LOGOS_DIR = path.join(ROOT, 'src/store/our-companies/ourCompaniesImages')

// partner name (as seeded) → logo filename
const PARTNER_LOGO_MAP = {
  '3M':               '3M.png',
  'PCE':              'pce.png',
  'Barton Engineering': 'barton.png',
  'CMP':              null,           // no logo found
  'Cembre':           null,
  'Raychem':          'raychem-logo.png',
  'Nexans':           null,
  'Mesc':             'MESC.jpg',
  'Ducab':            null,
  'HellermannTyton':  null,
  'MK Electric':      'mk-logo.jpg',
  'Decoduct':         'decoduct.png',
  'Breeze':           'breeze.png',
}

async function uploadPartnerLogos(token) {
  console.log('\n🤝 Uploading partner logos...')
  const partners = await getAll(token, 'partners')

  for (const partner of partners) {
    const filename = PARTNER_LOGO_MAP[partner.name]
    if (!filename) {
      console.log(`  skip ${partner.name} (no logo file)`)
      continue
    }
    const imgPath = path.join(PARTNER_LOGOS_DIR, filename)
    if (!fs.existsSync(imgPath)) {
      console.log(`  skip ${filename} (not found)`)
      continue
    }
    const doc = await uploadFile(token, imgPath, partner.name)
    if (doc) {
      await patch(token, 'partners', partner.id, { logo: doc.id })
      console.log(`  ✓ ${partner.name} → ${filename}`)
    }
  }
}

// ── Upload team member photos ─────────────────────────────────────────────────

const TEAM_IMAGES_DIR = path.join(ROOT, 'src/store/our-team/ourTeamImages')

// team member name → photo filename
const TEAM_IMAGE_MAP = {
  'Prakash Ahuja': 'Prakash_Ahuja.png',
  'Ibrahim Somji': 'Ibrahim_Somji.jpeg',
  'Jay Ahuja':     'Jay-Ahuja.jpg',
  'Vijay Ahuja':   'Vijay-Ahuja.jpg',
  'Amjad Ali':     'Amjad-Ali.jpg',
}

async function uploadTeamImages(token) {
  console.log('\n👥 Uploading team member photos...')
  const members = await getAll(token, 'team-members')

  for (const member of members) {
    const filename = TEAM_IMAGE_MAP[member.name]
    if (!filename) {
      console.log(`  skip ${member.name} (no image mapping)`)
      continue
    }
    const imgPath = path.join(TEAM_IMAGES_DIR, filename)
    if (!fs.existsSync(imgPath)) {
      console.log(`  skip ${filename} (file not found)`)
      continue
    }
    const doc = await uploadFile(token, imgPath, member.name)
    if (doc) {
      await patch(token, 'team-members', member.id, { photo: doc.id })
      console.log(`  ✓ ${member.name} → ${filename}`)
    }
  }
}

// ── Upload product images ─────────────────────────────────────────────────────

// product slug (from seed.js) → image filename in src/store/products/productsImages/
const PRODUCT_IMAGE_MAP = {
  // Cables
  armoured_cables:                         'armoured-cables.jpg',
  control_cables:                          'control-cables.jpg',
  multi_conductor:                         'multi-conductor-sheilded-cables.jpg',
  rubber_cable:                            'rubber-cables-ho7rnf.jpg',
  // Resin jointing
  resin_filled:                            'TSJ-SC.jpeg',
  // Cable glands
  A1A2_Cable_Gland:                        'a1-a2-cable-gland.jpg',
  A1A2_Cable_Glands:                       'a2-cable-glands.jpg',
  BW_Cable_Gland:                          'bw-cable-gland.jpg',
  BW_Cable_Glands:                         'bw-cable-gland1.jpg',
  CW_Cable_Gland:                          'cw-cable-glands.jpg',
  CW_Cable_Glands:                         'cw-cable-glands1.jpg',
  E1W_Cable_Gland:                         'e1w-cable-glands.jpg',
  E1W_Cable_Glands:                        'e1w-cable-glands1.jpg',
  E1FW_Cable_Gland:                        'a1-a2-cable-gland.jpg',
  e2fw_cable_gland:                        'a1-a2-cable-gland.jpg',
  PG_Cable_Glands:                         'a2-cable-glands.jpg',
  SS_Cable_Glands:                         'a2-cable-glands.jpg',
  gi_locknut:                              'a1-a2-cable-gland.jpg',
  blind_plug:                              'a1-a2-cable-gland.jpg',
  barrel_nipple:                           'a1-a2-cable-gland.jpg',
  earth_tag:                               'a1-a2-cable-gland.jpg',
  reducing_bush:                           'a1-a2-cable-gland.jpg',
  barrel_nipple_GI:                        'a1-a2-cable-gland.jpg',
  blind_plug_GI:                           'a1-a2-cable-gland.jpg',
  earth_tag_GI:                            'a1-a2-cable-gland.jpg',
  reducing_bush_GI:                        'a1-a2-cable-gland.jpg',
  hexagon_male_to_male_nipple:             'a1-a2-cable-gland.jpg',
  bi_hex_locknut:                          'a1-a2-cable-gland.jpg',
  bi_hex_locknut_GI:                       'a1-a2-cable-gland.jpg',
  // Cable lugs & connectors
  terminal_lugs:                           'a2-cable-glands.jpg',
  bi_metallic_lugs:                        'a2-cable-glands.jpg',
  short_barrel_lugs:                       'a2-cable-glands.jpg',
  tube_connectors:                         'a2-cable-glands.jpg',
  in_line_connectors:                      'a2-cable-glands.jpg',
  indent_press_connectors:                 'a2-cable-glands.jpg',
  indent_press_lugs:                       'a2-cable-glands.jpg',
  hexagonal_terminal_lugs:                 'a2-cable-glands.jpg',
  flexible_cord_end_sleeve:               'a2-cable-glands.jpg',
  terminal_blocks:                         'a2-cable-glands.jpg',
  // Industrial plugs & sockets (PCE)
  pce_industrial_plugs:                    'industrial-plug.png',
  pce_industrial_sockets:                  'industrial-plug.png',
  pce_industrial_couplers:                 'industrial-plug.png',
  pce_panel_sockets:                       'industrial-plug.png',
  pce_appliance_inlets:                    'industrial-plug.png',
  pce_distribution_boxes:                  'industrial-plug.png',
  pce_protection_caps:                     'industrial-plug.png',
  // Flexible/Rigid conduit
  flexible_conduit:                        'flexible-conduit-accessories.jpg',
  flexible_conduit_fittings:               'flexible-conduit-accessories.jpg',
  rigid_conduit:                           'rigid-conduit-accessories.jpg',
  rigid_conduit_fittings:                  'rigid-conduit-accessories.jpg',
  // GI Boxes
  gi_boxes_product:                        'switch-socket-box.jpg',
  // Scotch tapes
  scotch_electrical_tapes:                 'Scotch_22_Heavy_Duty_Tape.jpg',
  scotch_mastics:                          'scotch-vinyl-mastic-tape.jpg',
  // High voltage connectors
  high_voltage_connectors_product:         'Pf.jpg',
  // Cable management
  cable_ladder:                            'swifts-cable-ladder-cable-management-legrand.jpg',
  cable_tray:                              'swiftclip-hero-with-cgi-vide.jpg',
  cable_trunking:                          'swifts-cable-ladder-cable-management-legrand.jpg',
  // Wires
  wires_product:                           'panel-wire.jpg',
  // PVC conduits
  pvc_conduits_product:                    'conduit-system-round-conduit-fitting.png',
  // Cable ties
  cable_ties_product:                      '3m-Cable-Tie.jpg',
  // Industrial fans
  industrial_fans_product:                 'dallas-industrial-fan.png',
  // Wiring devices
  wiring_devices_product:                  'wiring-device.jpg',
  // Switchgear
  switchgear_assembly_product:             'fedder-distribution.jpg',
  switchgear_accessories_product:          'switchgear-accessories.jpg',
  // Laser
  laser_marking_machine_product:           'lasar-marketing-system.jpg',
  // Legacy keys from products.json (older products still in DB)
  Panel_Wire:                              'panel-wire.jpg',
  PVC_Flexible_Wire:                       'pvc-flexible-wire.jpg',
  Building_Wire:                           'building-wire.jpg',
  '3M_LV_Resin_Joint_Kit':                '3M-LV-Resin-Joint-Kit-technical.jpg',
  '3M_Wire_Pulling_Lubricant':             '3m-wire-pulling-lubricant.jpg',
  Cold_Shrink_Termination:                 'cold-shrink-termination.jpg',
  Heat_Shrink_Accessories:                 'heat-shrink-kit.jpg',
  Heat_Shrink_Termination:                 'heat-shrink-terminal.jpg',
  LV_3M_Cold_Shrink_Straight_Cable_Joint:  'lv-3m-cold-shrink-straight-cable-joints.jpg',
  Nylon_Cable_Tie:                         '3m-Cable-Tie.jpg',
  Industrial_Plug_And_Socket:              'industrial-plug.png',
  DS4_High_Current_Connectors:             'Pf.jpg',
  DX_Metal_Decontactor:                    'dx-metal-decontactor.jpg',
  PF_High_Current_Plugs_and_Socket_Outlets: 'pf-high-current-plugs-and-socket-outlets.jpg',
  Single_Pole_Power_Connectors:            'single-pole-power-connector.jpg',
  Cable_Ladder:                            'swifts-cable-ladder-cable-management-legrand.jpg',
  Cable_Tray:                              'swiftclip-hero-with-cgi-vide.jpg',
  Flexible_Conduit_And_Accessories:        'flexible-conduit-accessories.jpg',
  Rigid_Conduit_And_Accessories:           'rigid-conduit-accessories.jpg',
  PVC_Conduits:                            'conduit-system-round-conduit-fitting.png',
  Switchgear_Accessories:                  'switchgear-accessories.jpg',
  Switchgear_Accessories1:                 'hanger-switchgear.jpg',
  Switchgear_Assembly:                     'fedder-distribution.jpg',
  Industrial_Fans:                         'dallas-industrial-fan.png',
  GI_Switch_And_Socket_Boxes:              'switch-socket-box.jpg',
  Laser_Marking_Machine:                   'lasar-marketing-system.jpg',
  Arteor:                                  'Arteor.jpg',
  Belanko:                                 'Belanko.jpg',
  Ceiling_Rose:                            'mk-ceiling-rose.jpg',
  Mallia:                                  'Mallia.jpg',
  Plexo:                                   'plexo.jpg',
  Synergy:                                 'Synergy.jpg',
  Wiring_Devices:                          'wiring-device.jpg',
  PCS_Phase_Identification_Tape:           'pcs-identification.jpg',
  Scotch_22_Heavy_Duty_Tape:               'Scotch_22_Heavy_Duty_Tape.jpg',
  Scotch_33_Tape:                          'scotch-33-tape.jpg',
  Scotch_35_Tape:                          'scotch-35-tape.jpg',
  Scotch_Super_88_All_Weather_Tape:        '88-all.jpg',
  Scotch_T2228_Rubber_Mastic_Tape:         'scotch-t2228.jpg',
  Scotch_Vinyl_Mastic_Tape:               'scotch-vinyl-mastic-tape.jpg',
  Scotchfil_Insulation_Putty:              'scotchfil-insulation-putty.jpg',
  TSJ_SC:                                  'TSJ-SC.jpeg',
}

const IMAGES_DIR = path.join(ROOT, 'src/store/products/productsImages')

async function uploadProductImages(token) {
  console.log('\n🔧 Uploading product images...')
  const products = await getAll(token, 'products')

  // Upload all unique files first, track filename → media id
  const fileToMediaId = {}
  const usedFiles = new Set(Object.values(PRODUCT_IMAGE_MAP))

  for (const filename of usedFiles) {
    const imgPath = path.join(IMAGES_DIR, filename)
    if (!fs.existsSync(imgPath)) continue
    const doc = await uploadFile(token, imgPath, filename.replace(/\.[^.]+$/, ''))
    if (doc) {
      fileToMediaId[filename] = doc.id
      console.log(`  ✓ Uploaded ${filename} → id ${doc.id}`)
    }
  }

  // Link each product to its image (skip if already has one)
  let linked = 0
  for (const product of products) {
    if (product.image) continue
    const filename = PRODUCT_IMAGE_MAP[product.slug]
    if (!filename) continue
    const mediaId = fileToMediaId[filename]
    if (!mediaId) continue
    await patch(token, 'products', product.id, { image: mediaId })
    linked++
  }
  console.log(`  ✓ Linked images to ${linked} products`)
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n🚀 Uploading images to ${BASE_URL}\n`)
  try {
    const token = await login()
    await uploadLogo(token)
    await uploadNewsImages(token)
    await uploadCategoryImages(token)
    await uploadPartnerLogos(token)
    await uploadTeamImages(token)
    await uploadProductImages(token)
    console.log('\n✅ Image upload complete!\n')
  } catch (err) {
    console.error('\n❌ Upload failed:', err.message)
    process.exit(1)
  }
}

main()
