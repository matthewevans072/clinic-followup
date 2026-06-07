import { NextRequest, NextResponse } from 'next/server'
import { processSequences } from '@/lib/sequence'

export const runtime = 'nodejs'
export const maxDuration = 300

export async function GET(request: NextRequest) {
  const auth = request.headers.get('authorization')
  if (!process.env.CRON_SECRET || auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const results = await processSequences()
    return NextResponse.json({ success: true, processed: results.length, results })
  } catch (error) {
    console.error('Cron sequence error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
