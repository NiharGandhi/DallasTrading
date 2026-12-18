import { resend } from './email'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'

import { Media } from './collections/Media'
import { Users } from './collections/Users'
import { ProductCategories } from './collections/ProductCategories'
import { Products } from './collections/Products'
import { News } from './collections/News'
import { TeamMembers } from './collections/TeamMembers'
import { Pages } from './collections/Pages'
import { Partners } from './collections/Partners'
import { SiteSettings } from './globals/SiteSettings'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const frontendOrigins = ['https://dallastrading.net', 'https://www.dallastrading.net']
if (process.env.NODE_ENV === 'development') {
  frontendOrigins.push(process.env.PAYLOAD_PUBLIC_FRONTEND_URL || 'http://localhost:3000')
}

export default buildConfig({
  email: resend,
  admin: {
    avatar: 'default',
    meta: { titleSuffix: ' | Dallas Trading' },
    components: {
      graphics: {
        Icon: '/components/Dashboard#Icon',
        Logo: '/components/Dashboard#Logo',
      },
      views: { dashboard: { Component: '/components/Dashboard#Dashboard' } },
    },
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(__dirname),
      importMapFile: path.resolve(__dirname, "app/(payload)/importMap.js"),
    },
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  collections: [
    Media,
    Users,
    ProductCategories,
    Products,
    News,
    TeamMembers,
    Pages,
    Partners,
  ],
  globals: [SiteSettings],
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || '',
    },
    push: true,
  }),
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  upload: {
    limits: { fileSize: 10_000_000 }, // 10 MB
  },
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3002',
  cors: frontendOrigins,
  csrf: frontendOrigins,
})
