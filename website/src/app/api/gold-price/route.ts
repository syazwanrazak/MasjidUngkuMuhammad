import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const res = await fetch('https://api.hargaemas.my/prices', {
    next: { revalidate: 120 },  // cache 2 minutes server-side
  })

  if (!res.ok) {
    return NextResponse.json({ error: 'upstream_error' }, { status: 502 })
  }

  const data = await res.json()
  return NextResponse.json(data, {
    headers: { 'Cache-Control': 's-maxage=120, stale-while-revalidate=60' },
  })
}
