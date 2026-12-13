#!/usr/bin/env node
/**
 * Seed script for Payload CMS
 * Usage: node payload/scripts/seed.js
 *
 * Seeds: ProductCategories, Products (with details), News, TeamMembers, Partners, SiteSettings
 */

const BASE_URL = process.env.PAYLOAD_URL || 'https://cms.dallastrading.net'
const EMAIL = process.env.PAYLOAD_EMAIL || 'admin@dallastrading.net'
const PASSWORD = process.env.PAYLOAD_PASSWORD || 'Admin123456'

// ── Data ──────────────────────────────────────────────────────────────────────

const categories = [
  { slug: 'industrial_plugs_and_sockets', title: 'Industrial Plugs & Sockets', info: 'Industrial Plugs & Sockets provide a connection to the electrical mains rated at higher voltages and currents than household Plugs & Sockets.', order: 1 },
  { slug: 'cable_jointing_kit', title: 'Cable Jointing Kit / Termination', info: '3M™ Wire Pulling Lubricants are designed for specific applications such as cable pulling, moisture and corrosion protection, and preventing build up of glues, wax, inks, and paint.', order: 2 },
  { slug: 'flexiblerigid_conduit_and_accessories', title: 'Flexible/Rigid Conduit & Accessories', info: 'Rigid metal conduit is a thick-walled threaded tubing, usually made of coated steel, stainless steel or aluminum.', order: 3 },
  { slug: 'Resin_Jointing_Kits', title: 'Resin Jointing Kits', info: 'Resin-filled joints Type TSJ-SC for armoured and unarmoured power and control cables up to 1kV', order: 4 },
  { slug: 'gi_boxes', title: 'GI Boxes', info: 'Re-galvanised switch & socket boxes are available with or without brass earth terminals and with or without adjustable lug.', order: 5 },
  { slug: 'scotch_tapes_and_mastics', title: 'Scotch Tapes & Mastics', info: 'All Premium Tapes for industrial and factory used are available with wide range according to the various application', order: 6 },
  { slug: 'industrial_cable_glands', title: 'Industrial Cable Glands', info: 'Cable Glands are suitable for terminating any types of armored or unarmored cables.', order: 7 },
  { slug: 'industrial_cable_lugs_and_connectors', title: 'Industrial Cable Lugs & Connectors', info: 'The unique design of the inspection hole, helps the conductor to insert fully.', order: 8 },
  { slug: 'high_voltage_connectors', title: 'High Voltage Connectors', info: 'High Voltage Connectors are designed for hazardous areas, with protection mode.', order: 9 },
  { slug: 'cables', title: 'Cables', info: 'Can be used indoors or outdoors in cable ducts, cable trays, conduits or underground locations.', order: 10 },
  { slug: 'cable_management_system', title: 'Cable Management System', info: 'Each system is supported by a fully integrated range of time saving fixings and fittings.', order: 11 },
  { slug: 'wires', title: 'Wires', info: 'These cables are used for the purpose of lighting in residential and commercial building.', order: 12 },
  { slug: 'pvc_conduits', title: 'PVC Conduits', info: 'Decoduct conduits are manufactured from super high impact uPVC compound suitable to withstand harsh environments.', order: 13 },
  { slug: 'cable_ties', title: 'Cable Ties', info: 'Cable Ties are manufactured with special additives imparting resistant to UV radiation.', order: 14 },
  { slug: 'industrial_fans', title: 'Industrial Fans', info: 'As a leading supplier of Industrial and Commercial Grade Air Circulators, BREEZE® is recognized throughout the industry.', order: 15 },
  { slug: 'wiring_devices', title: 'Wiring Devices', info: 'They are easy to install and available through our extensive distributor network.', order: 16 },
  { slug: 'switchgear_assembly', title: 'Switchgear Assembly', info: 'We have successfully supplied to challenging projects in reputable organizations like DEWA, ADDC, MEDC.', order: 17 },
  { slug: 'switchgear_accessories', title: 'Switchgear Accessories', info: 'Construction, Power distribution and Automation systems.', order: 18 },
  { slug: 'laser_marking_machine', title: 'Laser Marking Machine', info: 'Laser Machines are ideally used for itching & marking over any metal or PVC Plates.', order: 19 },
]

const products = [
  { slug: 'armoured_cables', name: 'Armoured Cables', categorySlug: 'cables', company: 'Mesc' },
  { slug: 'control_cables', name: 'Control Cables', categorySlug: 'cables', company: 'Mesc' },
  { slug: 'multi_conductor', name: 'Multi Conductor, XLPE, Unshielded', categorySlug: 'cables', company: 'Mesc' },
  { slug: 'rubber_cable', name: 'Rubber Cable Ho7RNF', categorySlug: 'cables', company: 'Oxford Cavi' },
  { slug: 'resin_filled', name: 'Resin-filled joints Type TSJ-SC', categorySlug: 'Resin_Jointing_Kits', company: 'Raychem' },
  { slug: 'A1A2_Cable_Gland', name: 'A1/A2 Cable Gland', categorySlug: 'industrial_cable_glands', company: 'Elite' },
  { slug: 'A1A2_Cable_Glands', name: 'A1/A2 Cable Glands', categorySlug: 'industrial_cable_glands', company: 'CMP' },
  { slug: 'BW_Cable_Gland', name: 'BW Cable Gland', categorySlug: 'industrial_cable_glands', company: 'CMP' },
  { slug: 'CW_Cable_Gland', name: 'CW Cable Gland', categorySlug: 'industrial_cable_glands', company: 'CMP' },
  { slug: 'E1W_Cable_Gland', name: 'E1W Cable Gland', categorySlug: 'industrial_cable_glands', company: 'CMP' },
  { slug: 'E1FW_Cable_Gland', name: 'E1FW Cable Gland', categorySlug: 'industrial_cable_glands', company: 'CMP' },
  { slug: 'e2fw_cable_gland', name: 'E2FW Cable Gland', categorySlug: 'industrial_cable_glands', company: 'CMP' },
  { slug: 'BW_Cable_Glands', name: 'BW Cable Glands', categorySlug: 'industrial_cable_glands', company: 'Wadi' },
  { slug: 'PG_Cable_Glands', name: 'PG Cable Glands', categorySlug: 'industrial_cable_glands', company: 'Wadi' },
  { slug: 'gi_locknut', name: 'GI Locknut', categorySlug: 'industrial_cable_glands', company: 'Elite' },
  { slug: 'blind_plug', name: 'Blind Plug', categorySlug: 'industrial_cable_glands', company: 'CMP' },
  { slug: 'barrel_nipple', name: 'Barrel Nipple', categorySlug: 'industrial_cable_glands', company: 'CMP' },
  { slug: 'earth_tag', name: 'Earth Tag', categorySlug: 'industrial_cable_glands', company: 'CMP' },
  { slug: 'reducing_bush', name: 'Reducing Bush', categorySlug: 'industrial_cable_glands', company: 'CMP' },
  { slug: 'SS_Cable_Glands', name: 'SS Cable Glands', categorySlug: 'industrial_cable_glands', company: 'Wadi' },
  { slug: 'barrel_nipple_GI', name: 'Barrel Nipple - GI', categorySlug: 'industrial_cable_glands', company: 'Elite' },
  { slug: 'blind_plug_GI', name: 'Blind Plug - GI', categorySlug: 'industrial_cable_glands', company: 'Elite' },
  { slug: 'earth_tag_GI', name: 'Earth Tag - GI', categorySlug: 'industrial_cable_glands', company: 'Elite' },
  { slug: 'reducing_bush_GI', name: 'Reducing Bush - GI', categorySlug: 'industrial_cable_glands', company: 'Elite' },
  { slug: 'hexagon_male_to_male_nipple', name: 'Hexagon Male to Male Nipple', categorySlug: 'industrial_cable_glands', company: 'Elite' },
  { slug: 'bi_hex_locknut', name: 'Bi-hex Locknut', categorySlug: 'industrial_cable_glands', company: 'Elite' },
  { slug: 'bi_hex_locknut_GI', name: 'Bi-hex Locknut - GI', categorySlug: 'industrial_cable_glands', company: 'Elite' },
  { slug: 'terminal_lugs', name: 'Terminal Lugs', categorySlug: 'industrial_cable_lugs_and_connectors', company: 'Cembre' },
  { slug: 'bi_metallic_lugs', name: 'Bi-Metallic Lugs', categorySlug: 'industrial_cable_lugs_and_connectors', company: 'Cembre' },
  { slug: 'short_barrel_lugs', name: 'Short Barrel Lugs', categorySlug: 'industrial_cable_lugs_and_connectors', company: 'Cembre' },
  { slug: 'tube_connectors', name: 'Tube Connectors', categorySlug: 'industrial_cable_lugs_and_connectors', company: 'Cembre' },
  { slug: 'in_line_connectors', name: 'In-line Connectors', categorySlug: 'industrial_cable_lugs_and_connectors', company: 'Cembre' },
  { slug: 'indent_press_connectors', name: 'Indent Press Connectors', categorySlug: 'industrial_cable_lugs_and_connectors', company: 'Cembre' },
  { slug: 'indent_press_lugs', name: 'Indent Press Lugs', categorySlug: 'industrial_cable_lugs_and_connectors', company: 'Cembre' },
  { slug: 'hexagonal_terminal_lugs', name: 'Hexagonal Terminal Lugs', categorySlug: 'industrial_cable_lugs_and_connectors', company: 'Cembre' },
  { slug: 'flexible_cord_end_sleeve', name: 'Flexible Cord End Sleeve', categorySlug: 'industrial_cable_lugs_and_connectors', company: 'Cembre' },
  { slug: 'terminal_blocks', name: 'Terminal Blocks', categorySlug: 'industrial_cable_lugs_and_connectors', company: 'Cembre' },
  { slug: 'pce_industrial_plugs', name: 'PCE Industrial Plugs', categorySlug: 'industrial_plugs_and_sockets', company: 'PCE' },
  { slug: 'pce_industrial_sockets', name: 'PCE Industrial Sockets', categorySlug: 'industrial_plugs_and_sockets', company: 'PCE' },
  { slug: 'pce_industrial_couplers', name: 'PCE Industrial Couplers', categorySlug: 'industrial_plugs_and_sockets', company: 'PCE' },
  { slug: 'pce_panel_sockets', name: 'PCE Panel Sockets', categorySlug: 'industrial_plugs_and_sockets', company: 'PCE' },
  { slug: 'pce_appliance_inlets', name: 'PCE Appliance Inlets', categorySlug: 'industrial_plugs_and_sockets', company: 'PCE' },
  { slug: 'pce_distribution_boxes', name: 'PCE Distribution Boxes', categorySlug: 'industrial_plugs_and_sockets', company: 'PCE' },
  { slug: 'pce_protection_caps', name: 'PCE Protection Caps', categorySlug: 'industrial_plugs_and_sockets', company: 'PCE' },
  { slug: 'flexible_conduit', name: 'Flexible Conduit', categorySlug: 'flexiblerigid_conduit_and_accessories', company: 'Barton' },
  { slug: 'flexible_conduit_fittings', name: 'Flexible Conduit Fittings', categorySlug: 'flexiblerigid_conduit_and_accessories', company: 'Barton' },
  { slug: 'rigid_conduit', name: 'Rigid Conduit', categorySlug: 'flexiblerigid_conduit_and_accessories', company: 'Barton' },
  { slug: 'rigid_conduit_fittings', name: 'Rigid Conduit Fittings', categorySlug: 'flexiblerigid_conduit_and_accessories', company: 'Barton' },
  { slug: 'gi_boxes_product', name: 'GI Boxes', categorySlug: 'gi_boxes', company: 'Universal' },
  { slug: 'scotch_electrical_tapes', name: 'Scotch Electrical Tapes', categorySlug: 'scotch_tapes_and_mastics', company: '3M' },
  { slug: 'scotch_mastics', name: 'Scotch Mastics', categorySlug: 'scotch_tapes_and_mastics', company: '3M' },
  { slug: 'high_voltage_connectors_product', name: 'High Voltage Connectors', categorySlug: 'high_voltage_connectors', company: 'Nexans' },
  { slug: 'cable_ladder', name: 'Cable Ladder', categorySlug: 'cable_management_system', company: 'Barton' },
  { slug: 'cable_tray', name: 'Cable Tray', categorySlug: 'cable_management_system', company: 'Barton' },
  { slug: 'cable_trunking', name: 'Cable Trunking', categorySlug: 'cable_management_system', company: 'Barton' },
  { slug: 'wires_product', name: 'Wires', categorySlug: 'wires', company: 'Ducab' },
  { slug: 'pvc_conduits_product', name: 'PVC Conduits', categorySlug: 'pvc_conduits', company: 'Decoduct' },
  { slug: 'cable_ties_product', name: 'Cable Ties', categorySlug: 'cable_ties', company: 'HellermannTyton' },
  { slug: 'industrial_fans_product', name: 'Industrial Fans', categorySlug: 'industrial_fans', company: 'Breeze' },
  { slug: 'wiring_devices_product', name: 'Wiring Devices', categorySlug: 'wiring_devices', company: 'MK' },
  { slug: 'switchgear_assembly_product', name: 'Switchgear Assembly', categorySlug: 'switchgear_assembly', company: 'Dallas' },
  { slug: 'switchgear_accessories_product', name: 'Switchgear Accessories', categorySlug: 'switchgear_accessories', company: 'Various' },
  { slug: 'laser_marking_machine_product', name: 'Laser Marking Machine', categorySlug: 'laser_marking_machine', company: 'Various' },
]

const teamMembers = [
  { name: 'Prakash Ahuja', position: 'Chairman & Founder', bio: 'Prakash Ahuja is a pioneering figure in the electrical industry with over three decades of entrepreneurial experience. Known for his visionary leadership and deep business acumen, he has built Dallas Group of Companies on the foundations of trust, innovation, and excellence. Business is not just a profession for him — It is his passion and lifelong pursuit.', order: 1 },
  { name: 'Ibrahim Somji', position: 'Director', bio: 'A first-generation entrepreneur, Ibrahim Somji has made his mark in the electrical products sector as well as the real estate industry, having developed several prestigious towers. Highly regarded within the business community, he is known for his integrity, strategic insight, and straightforward approach to leadership.', order: 2 },
  { name: 'Jay Ahuja', position: 'Executive Director', bio: 'As Executive Director of Dallas Group, Jay Ahuja brings over two decades of diverse experience within the organization. He oversees the Group\'s overall operations and IT infrastructure across all branches in the Middle East. His hands-on leadership and commitment to operational excellence have been instrumental in strengthening Dallas\'s regional presence and efficiency.', order: 3 },
  { name: 'Vijay Ahuja', position: 'Director – Oman Operations', bio: 'Vijay Ahuja has an educational background in Management Information Systems and Accounting, combined with extensive training and experience in branding, business development, and marketing in both the US and Indian markets. Since 2015, as the leader of operations in Oman, his experience includes strategic planning, team management, and fostering relationships with key stakeholders.', order: 4 },
  { name: 'Amjad Ali', position: 'General Manager – UAE & Bahrain', bio: 'Amjad Ali, a qualified Electrical Engineer, has been an integral part of Dallas for over 30 years. Widely recognized by clients for his articulate technical guidance, his solutions have consistently delivered cost efficiency, reliability, and performance optimization. His long-standing commitment and deep product knowledge make him one of the most respected professionals in the industry.', order: 5 },
]

const newsArticles = [
  {
    slug: '3M',
    title: 'A Proud Moment: Dallas Trading Co. LLC Honored with the 3M Best Award',
    tagline: 'Dallas Trading Co. LLC recognized with the 3M Best Award for outstanding contribution to the 3M Electrical Market Business for 2024',
    date: '2025-04-15',
    content: 'At Dallas Trading Co. LLC, moments like these remind us why dedication, collaboration, and trust truly matter.\n\nWe are proud to share that our long-standing partner, 3M, has recognized Dallas Trading Co. LLC with the 3M Best Award for our outstanding contribution to the 3M Electrical Market Business for 2024.\n\nThe recognition was presented during a special ceremony in Dubai, where our leadership team — Mr. Jay Ahuja (Executive Director), Mr. Vijay Ahuja (Director – Oman Operations), and Mr. Amjad Ali (General Manager) — had the privilege of accepting the award on behalf of our entire organization.\n\nThis honor is more than a milestone; it reflects the strength of our partnership with 3M and our shared vision of driving innovation, reliability, and growth in the electrical market. Behind every achievement stands a dedicated team, supportive partners, and loyal customers — and this recognition belongs to all of them.\n\nWe extend our sincere gratitude to 3M for this acknowledgment and to every member of the Dallas Trading family for their relentless commitment to excellence. Together, we continue to power progress and build a brighter, more connected future.',
  },
  {
    slug: 'Barton',
    title: 'Strengthening Partnerships Through Knowledge | Barton Engineering x Dallas Trading Co. LLC',
    tagline: 'Engaging product training session strengthens partnership and technical expertise',
    date: '2025-09-10',
    content: 'We had the pleasure of hosting our valued principal supplier, Barton Engineering, at our Dubai warehouse for an engaging and hands-on product training session!\n\nLed by Mr. Rajnish Kapoor (Chief Operating Officer), the Barton team brought a wealth of expertise and enthusiasm to the session.\n\nWelcomed by our General Manager, Mr. Amjad Ali, and the Dallas Trading Co. team, the day was filled with collaboration, learning, and practical demonstrations focused on enhancing technical know-how of Barton\'s conduit and cable management systems.\n\nWe\'re truly grateful to the Barton Engineering team for their time, insights, and commitment to empowering our people.',
  },
  {
    slug: 'PCE',
    title: 'Strengthening Partnerships at Middle East Energy (MEE) 2025 – Dubai',
    tagline: 'Dallas Trading Co. LLC reconnects with PCE Austria at MEE 2025 to strengthen collaboration and explore new opportunities',
    date: '2025-04-05',
    content: 'There\'s something special about meeting long-time partners face-to-face — especially in an environment buzzing with innovation and opportunity.\n\nAt Middle East Energy (MEE) 2025, held at the Dubai World Trade Centre, the Dallas Trading Co. LLC team had the pleasure of reconnecting with our valued principal partner, PCE Austria.\n\nRepresented by Mr. Jay Ahuja (Executive Director), Mr. Vijay Ahuja (Director – Oman), Mr. Amjad Ali (General Manager), and Mr. Navjot (Sales Manager – Bahrain), the Dallas team visited the PCE Austria booth to discuss new ideas, strengthen collaboration, and explore ways to expand our shared footprint in the energy and electrical sectors.',
  },
  {
    slug: 'Ramadan2025',
    title: 'Ramadan Celebration with the Dallas Team',
    tagline: 'Celebrating Ramadan with the Dallas Team',
    date: '2025-03-28',
    content: 'The holy month of Ramadan is a time for reflection, togetherness, and gratitude. Dallas Trading Co. LLC marked this special occasion with a warm and joyous Ramadan celebration attended by our leadership and team members.\n\nThe event was graced by the presence of Mr. Prakash Ahuja (Chairman), Mr. Jay Ahuja (Executive Director), Mr. Vijay Ahuja (Director – Oman Operations), and Mr. Amjad Ali (General Manager), along with team members from various departments.\n\nIt was a wonderful evening filled with heartfelt conversations, laughter, and the spirit of unity that defines the Dallas family.',
  },
]

const partners = [
  { name: '3M', order: 1 },
  { name: 'PCE', order: 2 },
  { name: 'Barton Engineering', order: 3 },
  { name: 'CMP', order: 4 },
  { name: 'Cembre', order: 5 },
  { name: 'Raychem', order: 6 },
  { name: 'Nexans', order: 7 },
  { name: 'Mesc', order: 8 },
  { name: 'Ducab', order: 9 },
  { name: 'HellermannTyton', order: 10 },
  { name: 'MK Electric', order: 11 },
  { name: 'Decoduct', order: 12 },
  { name: 'Breeze', order: 13 },
]

// ── Helpers ───────────────────────────────────────────────────────────────────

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

async function post(token, collection, body) {
  const res = await fetch(`${BASE_URL}/api/${collection}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `JWT ${token}` },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) {
    const msg = data?.errors?.[0]?.message || data?.message || JSON.stringify(data)
    console.warn(`  ⚠ ${collection} [${res.status}]: ${msg}`)
    if (data?.errors) console.warn('  errors:', JSON.stringify(data.errors, null, 2))
    return null
  }
  return data.doc || data
}

async function getAll(token, collection) {
  const res = await fetch(`${BASE_URL}/api/${collection}?limit=200`, {
    headers: { Authorization: `JWT ${token}` },
  })
  const data = await res.json()
  return data.docs || []
}

async function patchGlobal(token, slug, body) {
  const res = await fetch(`${BASE_URL}/api/globals/${slug}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `JWT ${token}` },
    body: JSON.stringify(body),
  })
  return res.json()
}

// ── Seed functions ────────────────────────────────────────────────────────────

async function seedCategories(token) {
  console.log('\n📦 Seeding Product Categories...')
  const existing = await getAll(token, 'product-categories')
  const existingSlugs = new Set(existing.map(c => c.slug))
  const categoryMap = {}

  for (const cat of categories) {
    if (existingSlugs.has(cat.slug)) {
      console.log(`  skip ${cat.title} (exists)`)
      const found = existing.find(c => c.slug === cat.slug)
      if (found) categoryMap[cat.slug] = found.id
      continue
    }
    const doc = await post(token, 'product-categories', { title: cat.title, slug: cat.slug, info: cat.info, order: cat.order })
    if (doc) {
      categoryMap[cat.slug] = doc.id
      console.log(`  ✓ ${cat.title}`)
    }
  }
  return categoryMap
}

async function seedProducts(token, categoryMap) {
  console.log('\n🔧 Seeding Products...')
  const existing = await getAll(token, 'products')
  const existingSlugs = new Set(existing.map(p => p.slug))

  for (const p of products) {
    if (existingSlugs.has(p.slug)) {
      console.log(`  skip ${p.name} (exists)`)
      continue
    }
    const categoryId = categoryMap[p.categorySlug]
    const body = {
      name: p.name,
      slug: p.slug,
      category: categoryId || undefined,
      company: { name: p.company },
    }
    const doc = await post(token, 'products', body)
    if (doc) console.log(`  ✓ ${p.name}`)
  }
}

async function seedTeam(token) {
  console.log('\n👥 Seeding Team Members...')
  const existing = await getAll(token, 'team-members')
  const existingNames = new Set(existing.map(t => t.name))

  for (const m of teamMembers) {
    if (existingNames.has(m.name)) {
      console.log(`  skip ${m.name} (exists)`)
      continue
    }
    const doc = await post(token, 'team-members', { name: m.name, position: m.position, bio: m.bio, order: m.order })
    if (doc) console.log(`  ✓ ${m.name}`)
  }
}

async function seedNews(token) {
  console.log('\n📰 Seeding News Articles...')
  const existing = await getAll(token, 'news-articles')
  const existingSlugs = new Set(existing.map(n => n.slug))

  for (const n of newsArticles) {
    if (existingSlugs.has(n.slug)) {
      console.log(`  skip ${n.title} (exists)`)
      continue
    }
    const doc = await post(token, 'news-articles', {
      title: n.title,
      slug: n.slug,
      tagline: n.tagline,
      date: n.date,
      content: n.content,
    })
    if (doc) console.log(`  ✓ ${n.title}`)
  }
}

async function seedPartners(token) {
  console.log('\n🤝 Seeding Partners...')
  const existing = await getAll(token, 'partners')
  const existingNames = new Set(existing.map(p => p.name))

  for (const p of partners) {
    if (existingNames.has(p.name)) {
      console.log(`  skip ${p.name} (exists)`)
      continue
    }
    const doc = await post(token, 'partners', { name: p.name, order: p.order })
    if (doc) console.log(`  ✓ ${p.name}`)
  }
}

async function seedPages(token) {
  console.log('\n📄 Seeding Pages...')
  const existing = await getAll(token, 'pages')
  const existingSlugs = new Set(existing.map(p => p.slug))

  const pages = [
    {
      title: 'Home',
      slug: 'home',
      seoTitle: 'Dallas Trading Co. LLC — Electrical Products Supplier in the Middle East',
      seoDescription: 'Dallas Trading Co. LLC is a leading supplier of electrical products across UAE, Oman, Bahrain and Saudi Arabia.',
      sections: [
        {
          blockType: 'statsBlock',
          heading: 'About Us',
          stats: [
            { number: '1000+', label: 'Customers Served' },
            { number: '10+', label: 'Countries in Operation' },
            { number: '200+', label: 'Products Catalogue' },
            { number: '150+', label: 'Suppliers Across Globe' },
          ],
        },
        {
          blockType: 'tributeBlock',
          heading: 'A TRIBUTE OF RESPECT',
          imageAlt: 'Dr. Robert Ehrlich',
          paragraphs: [
            { text: 'We deeply mourn the passing of Dr. Robert Ehrlich.' },
            { text: 'Our heartfelt condolences to his family and everyone at PCE. May they find strength and courage during this difficult time.' },
            { text: 'We honour his significant contributions to PCE and the electrical industry, recognising the lasting legacy of his work and leadership.' },
          ],
        },
      ],
    },
    {
      title: 'Contact Us',
      slug: 'contact-us',
      seoTitle: 'Contact Us | Dallas Trading Co. LLC',
      seoDescription: 'Get in touch with Dallas Trading Co. LLC — offices in Dubai, Oman, Bahrain and Saudi Arabia.',
      sections: [
        {
          blockType: 'officesBlock',
          heading: 'Our Offices',
          offices: [
            {
              name: 'Dubai - United Arab Emirates',
              address: 'Dubai Industrial City Phase 1, J Block, Warehouse No. 08, P.O. Box 2028, Dubai, United Arab Emirates.',
              phone: '+971 4 363 5500',
              fax: '+971 4 429 0088',
              email: 'info@dallastrading.net',
              mapUrl: 'https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d3620.105210625898!2d55.06092531500273!3d24.860255984054014!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjTCsDUxJzM2LjkiTiA1NcKwMDMnNDcuMiJF!5e0!3m2!1sen!2sae!4v1690217954086!5m2!1sen!2sae',
            },
            {
              name: 'Muscat - Sultanate of Oman',
              address: 'PC 111, Ghala Industrial Area, Muscat, Sultanate of Oman',
              phone: '+968 2 459 3041',
              email: 'vijay@dallastrading.net',
              mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14627.436410419681!2d58.34767921107112!3d23.57350333324495!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e91ffd75ae2f525%3A0xba7e54290d8f6b76!2sGhala%20Industrial%20Area!5e0!3m2!1sen!2sin!4v1687796554275!5m2!1sen!2sin',
            },
            {
              name: 'Hidd - Kingdom of Bahrain',
              address: 'Majaal 4, Bldg 1988, Unit 13, Road 1527, Block 115, BIW, Hidd Industrial Area, Kingdom of Bahrain',
              phone: '+973 3398 8702',
              email: 'info@dallastrading.net',
              mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3577.5647892982376!2d50.65827831502199!3d26.233617683416664!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e49b8f3c8f8f8f1%3A0x1c8f8f8f8f8f8f8!2sHidd%20Industrial%20Area%2C%20Bahrain!5e0!3m2!1sen!2sin!4v1690217954086!5m2!1sen!2sae',
            },
            {
              name: 'Khobar - Kingdom of Saudi Arabia',
              address: 'Office - G1, Balghonaim Business center, Albandariya, Khobar, 34423 Saudi Arabia.',
              phone: '+966 50 216 1756',
              email: 'connect@pesgulf.com',
              mapUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3576.540307099004!2d50.21013868363719!3d26.30899842651879!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e49e850b45d6c4d%3A0x23d6bfd422117c93!2z2YXYsdmD2LIg2KjYp9mE2LrZhtmK2YUg2YTZhNij2LnZhuan2YQgQmFsZ2hvbmFpbSBidXNpbmVzcyBjZW50ZXI!5e0!3m2!1sen!2sae!4v1762784850551!5m2!1sen!2sae',
            },
          ],
        },
      ],
    },
    {
      title: 'Management',
      slug: 'management',
      seoTitle: 'Management | Dallas Trading Co. LLC',
      seoDescription: 'Meet the leadership team behind Dallas Trading Co. LLC — experienced professionals driving excellence across the GCC.',
      sections: [
        {
          blockType: 'introBlock',
          heading: 'Our Team',
          subheading: 'Leadership',
          description: 'A team of passionate professionals dedicated to delivering exceptional results with creativity and expertise.',
        },
      ],
    },
    {
      title: 'News',
      slug: 'news',
      seoTitle: 'News | Dallas Trading Co. LLC',
      seoDescription: 'Latest news and updates from Dallas Trading Co. LLC.',
      sections: [
        {
          blockType: 'introBlock',
          heading: 'News',
          subheading: 'Latest Updates',
          description: 'Stay up to date with the latest news and updates from Dallas Trading Co. LLC.',
        },
      ],
    },
    {
      title: 'Products',
      slug: 'products',
      seoTitle: 'Products | Dallas Trading Co. LLC',
      seoDescription: 'Browse our full range of electrical products — industrial plugs, cable glands, conduits, wiring devices and more.',
      sections: [
        {
          blockType: 'introBlock',
          heading: 'Our Products',
          subheading: 'Product Catalogue',
          description: 'Dallas Trading Co. LLC offers a comprehensive range of electrical products from leading global brands. Browse our catalogue to find the right solution for your project.',
        },
      ],
    },
  ]

  for (const page of pages) {
    if (existingSlugs.has(page.slug)) {
      console.log(`  skip ${page.title} (exists)`)
      continue
    }
    const doc = await post(token, 'pages', page)
    if (doc) console.log(`  ✓ ${page.title}`)
  }
}

async function seedSiteSettings(token) {
  console.log('\n⚙️  Seeding Site Settings...')
  const doc = await patchGlobal(token, 'site-settings', {
    siteName: 'Dallas Trading Co. LLC',
    siteDescription: 'Leading supplier of electrical products in the Middle East — UAE, Oman, Saudi Arabia & Bahrain.',
    headerLogo: null,
    footerText: '© 2025 Dallas Trading Co. LLC. All rights reserved.',
    socialLinks: {
      linkedin: 'https://www.linkedin.com/company/dallas-trading-co-llc',
      instagram: '',
      facebook: '',
    },
  })
  console.log('  ✓ Site Settings updated')
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log(`\n🚀 Seeding Payload CMS at ${BASE_URL}\n`)
  try {
    const token = await login()
    const categoryMap = await seedCategories(token)
    await seedProducts(token, categoryMap)
    await seedTeam(token)
    await seedNews(token)
    await seedPartners(token)
    await seedPages(token)
    await seedSiteSettings(token)
    console.log('\n✅ Seed complete!\n')
  } catch (err) {
    console.error('\n❌ Seed failed:', err.message)
    process.exit(1)
  }
}

main()
