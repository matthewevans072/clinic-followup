import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { processSequences } from '@/lib/sequence'

export const runtime = 'nodejs'
export const maxDuration = 300

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { results, errors } = await processSequences()
    return NextResponse.json({ success: true, processed: results.length, results, errors })
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 })
  }
}
