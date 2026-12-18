import { randomBytes } from 'node:crypto'
import { NextResponse, type NextRequest } from 'next/server'

export const config = { matcher: '/admin/:path*' }

export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV !== 'production') return NextResponse.next()

  const nonce = randomBytes(18).toString('base64')
  const policy = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    // Payload 3.97 ResolveThemeOnClient renders a fixed pre-paint script without a nonce.
    `script-src 'self' 'nonce-${nonce}' 'sha256-eW4XVtkvWTCtmjlnNAPE5rZMcNdfXCcVtmT7b4zs/SM='`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://rsms.me",
    "font-src 'self' data: https://fonts.gstatic.com https://rsms.me",
    "img-src 'self' data: blob: https://www.dallastrading.net",
    "connect-src 'self' https://www.dallastrading.net https://dallastrading.net",
    "frame-src 'self' https://www.dallastrading.net https://dallastrading.net",
    "worker-src 'self' blob:",
  ].join('; ')

  // Next reads the request CSP when rendering its inline bootstrap scripts.
  const headers = new Headers(request.headers)
  headers.set('Content-Security-Policy', policy)
  headers.delete('Content-Security-Policy-Report-Only')
  const response = NextResponse.next({ request: { headers } })
  response.headers.set('Content-Security-Policy', policy)
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}
