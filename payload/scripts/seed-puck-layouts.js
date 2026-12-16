/**
 * seed-puck-layouts.js
 *
 * Pre-populates the Puck visual editor canvas for each page with the
 * existing hardcoded site content, so editors open the editor and see
 * the current page represented as blocks — not a blank canvas.
 *
 * Run from VPS:
 *   node /var/www/DallasTrading/payload/scripts/seed-puck-layouts.js
 */

const BASE_URL = process.env.PAYLOAD_URL || 'http://localhost:3002';
const EMAIL    = process.env.PAYLOAD_EMAIL || 'admin@dallastrading.net';
const PASSWORD = process.env.PAYLOAD_PASSWORD || 'Admin123456';

// ─── Helper: generate a simple unique ID ──────────────────────────────────────

let _id = 1;
const uid = (prefix = 'block') => `${prefix}-${Date.now()}-${_id++}`;

// ─── Helper: build a Puck component entry ────────────────────────────────────

const block = (type, props) => ({ type, props: { id: uid(type), ...props } });

// ─── Page layouts ─────────────────────────────────────────────────────────────

// ─── Paste URLs from upload-home-media.js output here ─────────────────────────
const CAROUSEL_IMG_1 = "https://cms.dallastrading.net/api/media/file/carousel1.jpg";
const CAROUSEL_IMG_2 = "https://cms.dallastrading.net/api/media/file/carousel2.webp";
const CAROUSEL_IMG_3 = "https://cms.dallastrading.net/api/media/file/carousel3.jpg";
const TRIBUTE_PHOTO  = "https://cms.dallastrading.net/api/media/file/dr_robert_ehrlich.jpeg";
const PRODUCT_IMG_1  = "https://cms.dallastrading.net/api/media/file/industrial_plugs_and_sockets.png";
const PRODUCT_IMG_2  = "https://cms.dallastrading.net/api/media/file/flexible-conduit-accessories.png";
const PRODUCT_IMG_3  = "https://cms.dallastrading.net/api/media/file/cable-termination-kit.png";
const PRODUCT_IMG_4  = "https://cms.dallastrading.net/api/media/file/TSJ-SC.jpeg";

const layouts = {

  // ── HOME ────────────────────────────────────────────────────────────────────
  home: {
    root: { props: { title: 'Home' } },
    content: [
      block('HeroCarousel', {
        slides: [
          {
            rank: '',
            company: 'Electrical Products & Industrial Solutions',
            info: "for Commercial Projects — Powering UAE's Infrastructure Since 1995",
            extraText: '30+ Years of Excellence in Electrical Industrial Solutions',
            imageUrl: CAROUSEL_IMG_1,
          },
          {
            rank: '23',
            company: 'High Caliber Professionals',
            info: 'delivering techno-commercial excellence across the region.',
            extraText: 'Trusted by 1,000+ Customers Across 10+ Countries',
            imageUrl: CAROUSEL_IMG_2,
          },
          {
            rank: '1st',
            company: 'ISO 9001:2008 Certified',
            info: 'Electrical Trading Company in U.A.E',
            extraText: 'Quality Assured Products from 150+ Global Suppliers',
            imageUrl: CAROUSEL_IMG_3,
          },
        ],
      }),

      block('StatsSection', {
        heading: 'About Us',
        stats: [
          { count: 1000, suffix: '+', label: 'Customers Served' },
          { count: 10,   suffix: '+', label: 'Countries in Operation' },
          { count: 200,  suffix: '+', label: 'Products Catalogue' },
          { count: 150,  suffix: '+', label: 'Suppliers Across Globe' },
        ],
      }),

      block('TributeSection', {
        heading: 'A TRIBUTE OF RESPECT',
        photoUrl: TRIBUTE_PHOTO,
        photoAlt: 'Dr. Robert Ehrlich',
        paragraphs: [
          { text: 'We deeply mourn the passing of Dr. Robert Ehrlich.' },
          { text: 'Our heartfelt condolences to his family and everyone at PCE. May they find strength and courage during this difficult time.' },
          { text: 'We honour his significant contributions to PCE and the electrical industry, recognising the lasting legacy of his work and leadership.' },
        ],
      }),

      block('ProductsPreview', {
        buttonLabel: 'View All Products',
        products: [
          { imageUrl: PRODUCT_IMG_1, altText: 'Industrial Plugs & Sockets', info: 'Industrial Plugs & Sockets provide a connection to the electrical mains rated at higher voltages and currents than household Plugs & Sockets.', linkId: 'industrial_plugs_and_sockets' },
          { imageUrl: PRODUCT_IMG_3, altText: 'Cable Termination Kit', info: '3M™ Wire Pulling Lubricants are designed for specific applications such as cable pulling, moisture and corrosion protection.', linkId: 'cable_jointing_kit' },
          { imageUrl: PRODUCT_IMG_2, altText: 'Flexible Conduit Accessories', info: 'Rigid metal conduit is a thick-walled threaded tubing, usually made of coated steel, stainless steel or aluminum.', linkId: 'flexiblerigid_conduit_and_accessories' },
          { imageUrl: PRODUCT_IMG_4, altText: 'Resin Jointing Kits', info: 'Resin-filled joints Type TSJ-SC for armoured and unarmoured power and control cables up to 1kV.', linkId: 'Resin_Jointing_Kits' },
        ],
      }),

      block('PartnersSection', {
        heading1: 'Our',
        heading2: 'Partners',
        subtitle: 'Authorized Distributors of Leading Global Brands',
        backgroundColor: '#ffffff',
      }),

      block('RecentNewsSection', {
        heading1: 'Recent',
        heading2: 'News',
        subtitle: 'Stay Updated with Our Latest Announcements and Partnerships',
        limit: 3,
        backgroundColor: '#f4f6f8',
      }),
    ],
  },

  // ── ABOUT US ────────────────────────────────────────────────────────────────
  'about-us': {
    root: { props: { title: 'About Us' } },
    content: [
      block('AboutPage', {}),
    ],
  },

  // ── MANAGEMENT ──────────────────────────────────────────────────────────────
  management: {
    root: { props: { title: 'Management' } },
    content: [
      block('TeamPage', {}),
    ],
  },

  // ── CONTACT US ──────────────────────────────────────────────────────────────
  'contact-us': {
    root: { props: { title: 'Contact Us' } },
    content: [
      block('ContactPage', {}),
    ],
  },
};

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  // 1. Login
  console.log(`\nLogging in as ${EMAIL}...`);
  const loginRes = await fetch(`${BASE_URL}/api/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  if (!loginRes.ok) {
    console.error('Login failed:', await loginRes.text());
    process.exit(1);
  }
  const { token } = await loginRes.json();
  console.log('Login successful.\n');

  const headers = { 'Content-Type': 'application/json', Authorization: `JWT ${token}` };

  // 2. Fetch all pages
  const pagesRes = await fetch(`${BASE_URL}/api/pages?limit=100&depth=0`, { headers });
  const { docs: pages } = await pagesRes.json();
  console.log(`Found ${pages.length} pages in Payload.\n`);

  // 3. For each layout, find the matching page and PATCH puckLayout
  for (const [slug, layout] of Object.entries(layouts)) {
    const page = pages.find((p) => p.slug === slug);
    if (!page) {
      console.log(`  [SKIP] Page "${slug}" not found in Payload — create it first via /editor`);
      continue;
    }

    const force = process.argv.includes('--force');
    if (page.puckLayout && !force) {
      console.log(`  [SKIP] Page "${slug}" already has a puckLayout — not overwriting.`);
      console.log(`         Run with --force to overwrite: node seed-puck-layouts.js --force`);
      continue;
    }
    if (page.puckLayout && force) {
      console.log(`  [FORCE] Overwriting existing puckLayout for "${slug}"...`);
    }

    process.stdout.write(`  Seeding "${slug}"... `);
    const patchRes = await fetch(`${BASE_URL}/api/pages/${page.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ puckLayout: layout }),
    });

    if (patchRes.ok) {
      console.log('done ✓');
    } else {
      const err = await patchRes.json().catch(() => ({}));
      console.log(`FAILED — ${err?.errors?.[0]?.message || patchRes.status}`);
    }
  }

  console.log('\nDone. Open dallastrading.net/editor to see the pre-populated layouts.\n');
  console.log('Note: Hero carousel slide images are blank — paste image URLs from');
  console.log('cms.dallastrading.net/admin/collections/media into the editor.\n');
}

main().catch((e) => { console.error(e); process.exit(1); });
