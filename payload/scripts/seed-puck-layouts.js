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
      block('TextSection', {
        heading: 'About Dallas Group of Companies',
        body: 'Welcome to Dallas Group of Companies — a trusted name in the trading and distribution of high-quality electrical products and industrial solutions across the GCC.',
        backgroundColor: '#1a2a4a',
        textColor: '#ffffff',
        alignment: 'center',
        paddingY: '60px',
        maxWidth: '800px',
      }),

      block('TextSection', {
        heading: 'Our Story',
        body: 'Founded in 1995 under the visionary leadership of Mr. Prakash Ahuja, Dallas Group has evolved from its roots in Dubai into a multi-regional enterprise with a strong presence in the UAE, Oman, and Bahrain, and a growing footprint through an associated company in Dammam, Saudi Arabia.',
        backgroundColor: '#ffffff',
        textColor: '#333333',
        alignment: 'left',
        paddingY: '48px',
        maxWidth: '860px',
      }),

      block('TextSection', {
        heading: 'Our Excellence',
        body: 'Over the years, Dallas has built a reputation for reliability, efficiency, and customer-focused service. Guided by a well-structured management framework — with Mr. Prakash Ahuja at the helm and each division led by experienced General Managers and Directors — the Group ensures streamlined operations and consistent excellence across all regions.',
        backgroundColor: '#f4f6f8',
        textColor: '#333333',
        alignment: 'left',
        paddingY: '48px',
        maxWidth: '860px',
      }),

      block('TextSection', {
        heading: 'Our Approach',
        body: 'At Dallas, we believe in partnership-driven growth. Our customers are our collaborators, and we go beyond supplying products by offering technical expertise, cost-effective solutions, and end-to-end support. Our centralized sales coordination and sourcing teams based in Dubai, Oman, and Bahrain work closely to ensure timely deliveries, technical assistance, and superior after-sales service.',
        backgroundColor: '#ffffff',
        textColor: '#333333',
        alignment: 'left',
        paddingY: '48px',
        maxWidth: '860px',
      }),

      block('TextSection', {
        heading: 'Our Commitment',
        body: 'We are deeply committed to innovation, sustainability, and alignment with government initiatives aimed at building a more energy-efficient and sustainable future. Through continuous research, collaboration with consultants, and a focus on operational efficiency, Dallas Group continues to expand its capabilities — delivering value, fostering trust, and driving long-term success across the Middle East.',
        backgroundColor: '#f4f6f8',
        textColor: '#333333',
        alignment: 'left',
        paddingY: '48px',
        maxWidth: '860px',
      }),

      block('PartnersSection', {
        heading1: 'Our',
        heading2: 'Partners',
        subtitle: 'Authorized Distributors of Leading Global Brands',
        backgroundColor: '#ffffff',
      }),
    ],
  },

  // ── MANAGEMENT ──────────────────────────────────────────────────────────────
  management: {
    root: { props: { title: 'Management' } },
    content: [
      block('TextSection', {
        heading: 'Our Leadership Team',
        body: 'A team of passionate professionals dedicated to delivering exceptional results with creativity and expertise.',
        backgroundColor: '#1a2a4a',
        textColor: '#ffffff',
        alignment: 'center',
        paddingY: '60px',
        maxWidth: '700px',
      }),

      block('TeamSection', {
        heading1: 'Our',
        heading2: 'Team',
        subtitle: 'Meet the people behind Dallas Trading Co. LLC',
        backgroundColor: '#f4f6f8',
      }),
    ],
  },

  // ── CONTACT US ──────────────────────────────────────────────────────────────
  'contact-us': {
    root: { props: { title: 'Contact Us' } },
    content: [
      block('TextSection', {
        heading: 'Contact Us',
        body: 'Get in touch with our team across the GCC. Select your nearest office to find contact details and directions.',
        backgroundColor: '#1a2a4a',
        textColor: '#ffffff',
        alignment: 'center',
        paddingY: '60px',
        maxWidth: '700px',
      }),

      block('OfficesSection', {
        heading: 'Our Offices',
        backgroundColor: '#f4f6f8',
        offices: [
          {
            name: 'Dubai — United Arab Emirates',
            address: 'Dubai Industrial City Phase 1, J Block, Warehouse No. 08, P.O. Box 2028, Dubai, United Arab Emirates.',
            phone: '+971 4 363 5500',
            fax: '+971 4 429 0088',
            email: 'info@dallastrading.net',
            mapUrl: 'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3620.105210625898!2d55.06092531500273!3d24.860255984054014!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjTCsDUxJzM2LjkiTiA1NcKwMDMnNDcuMiJF!5e0!3m2!1sen!2sae!4v1690217954086!5m2!1sen!2sae',
          },
          {
            name: 'Muscat — Sultanate of Oman',
            address: 'PC 111, Ghala Industrial Area, Muscat, Sultanate of Oman',
            phone: '+968 2 459 3041',
            fax: '',
            email: 'vijay@dallastrading.net',
            mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14627.436410419681!2d58.34767921107112!3d23.57350333324495!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e91ffd75ae2f525%3A0xba7e54290d8f6b76!2sGhala%20Industrial%20Area!5e0!3m2!1sen!2sin!4v1687796554275!5m2!1sen!2sin',
          },
          {
            name: 'Hidd — Kingdom of Bahrain',
            address: 'Majaal 4, Bldg 1988, Unit 13, Road 1527, Block 115, BIW, Hidd Industrial Area, Kingdom of Bahrain',
            phone: '+973 3398 8702',
            fax: '',
            email: 'info@dallastrading.net',
            mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3577.5647892982376!2d50.65827831502199!3d26.233617683416664!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e49b8f3c8f8f8f1%3A0x1c8f8f8f8f8f8f8!2sHidd%20Industrial%20Area%2C%20Bahrain!5e0!3m2!1sen!2sin!4v1690217954086!5m2!1sen!2sae',
          },
          {
            name: 'Khobar — Kingdom of Saudi Arabia',
            address: 'Office - G1, Balghonaim Business Center, Albandariya, Khobar, 34423 Saudi Arabia.',
            phone: '+966 50 216 1756',
            fax: '',
            email: 'connect@pesgulf.com',
            mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3576.540307099004!2d50.21013868363719!3d26.30899842651879!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e49e850b45d6c4d%3A0x23d6bfd422117c93!2z2YXYsdmD2LIg2KjYp9mE2LrZhtmK2YUg2YTZhNij2LnZhNin2YQgQmFsZ2hvbmFpbSBidXNpbmVzcyBjZW50ZXI!5e0!3m2!1sen!2sae!4v1762784850551!5m2!1sen!2sae',
          },
        ],
      }),

      block('ContactForm', {
        heading: 'Send Us a Message',
        subtext: 'For general enquiries please contact us using the form below:',
        backgroundColor: '#ffffff',
      }),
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
