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

const CATEGORY_IMAGE_MAP = {
  'industrial_plugs_and_sockets': 'industrial_plugs_and_sockets.png',
  'flexiblerigid_conduit_and_accessories': 'flexible-conduit-accessories.png',
  'cable_jointing_kit': 'cable-termination-kit.png',
  'Resin_Jointing_Kits': 'TSJ-SC.jpeg',
}

async function uploadCategoryImages(token) {
  console.log('\n📦 Uploading category images...')
  const categories = await getAll(token, 'product-categories')

  for (const [slug, filename] of Object.entries(CATEGORY_IMAGE_MAP)) {
    const imgPath = path.join(ROOT, 'src/images', filename)
    if (!fs.existsSync(imgPath)) {
      console.log(`  skip ${filename} (not found)`)
      continue
    }
    const cat = categories.find(c => c.slug === slug)
    if (!cat) {
      console.log(`  skip ${slug} (category not found in DB)`)
      continue
    }

    const doc = await uploadFile(token, imgPath, cat.title)
    if (doc) {
      await patch(token, 'product-categories', cat.id, { image: doc.id })
      console.log(`  ✓ ${cat.title} → ${filename}`)
    }
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n🚀 Uploading images to ${BASE_URL}\n`)
  try {
    const token = await login()
    await uploadLogo(token)
    await uploadNewsImages(token)
    await uploadCategoryImages(token)
    console.log('\n✅ Image upload complete!\n')
  } catch (err) {
    console.error('\n❌ Upload failed:', err.message)
    process.exit(1)
  }
}

main()
