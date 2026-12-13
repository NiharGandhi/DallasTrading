import { NotFoundPage, generatePageMetadata } from '@payloadcms/next/views'
import config from '@payload-config'

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] }>
}

export async function generateMetadata({ params, searchParams }: Args) {
  return generatePageMetadata({ config, params, searchParams })
}

export default async function NotFound({ params, searchParams }: Args) {
  return NotFoundPage({ config, params, searchParams })
}
