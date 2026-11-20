import { timingSafeEqual } from 'node:crypto'
import { next } from '@vercel/functions'

// Password protection for the deployed sites (Vercel Routing Middleware; runs before every request, on all plans).
// Turned on per Vercel project by setting the SITE_PASSWORD environment variable; projects without it stay open.
// Visitors get the browser's sign-in box: any username, and the password. It covers every request, scripts and
// images included, so no page content or code is served without it. Change the password in Vercel, then redeploy.

const REALM = 'Private prototype'

const matches = (given: string, expected: string) => {
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export default function middleware(request: Request) {
  const password = process.env.SITE_PASSWORD
  if (!password) return next() // not set on this project: open

  const header = request.headers.get('authorization') ?? ''
  if (header.startsWith('Basic ')) {
    const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8')
    const given = decoded.slice(decoded.indexOf(':') + 1) // the username is ignored
    if (matches(given, password)) return next()
  }

  return new Response('This prototype is private. Reload the page to sign in.', {
    status: 401,
    headers: { 'WWW-Authenticate': `Basic realm="${REALM}", charset="UTF-8"`, 'Cache-Control': 'no-store' },
  })
}
