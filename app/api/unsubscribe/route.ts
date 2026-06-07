import { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
  const patientId = request.nextUrl.searchParams.get('id')

  if (!patientId) {
    return htmlResponse(page('Error', 'Invalid unsubscribe link.'), 400)
  }

  const { error } = await supabase
    .from('patients')
    .update({ sequence_status: 'paused', consent_email: false })
    .eq('id', patientId)

  if (error) {
    return htmlResponse(page('Error', 'Something went wrong. Please contact us directly.'), 500)
  }

  await supabase.from('events').insert({
    patient_id: patientId,
    type: 'unsubscribed',
    metadata: {},
  })

  return htmlResponse(page('Unsubscribed', "You've been unsubscribed and won't receive any more follow-up emails from us."))
}

function htmlResponse(html: string, status = 200) {
  return new Response(html, { status, headers: { 'Content-Type': 'text/html' } })
}

function page(heading: string, message: string) {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${heading}</title></head>
<body style="font-family:'Helvetica Neue',Arial,sans-serif;text-align:center;padding:80px 20px;background:#f5f5f5;">
  <div style="max-width:480px;margin:0 auto;background:#fff;padding:48px;border-radius:8px;">
    <h1 style="margin:0 0 16px;font-size:24px;color:#111;">${heading}</h1>
    <p style="margin:0;font-size:16px;line-height:1.6;color:#555;">${message}</p>
  </div>
</body>
</html>`
}
