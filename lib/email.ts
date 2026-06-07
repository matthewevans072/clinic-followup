import { Resend } from 'resend'
import { getBaseUrl, CLINIC_NAME } from './config'

const resend = new Resend(process.env.RESEND_API_KEY!)

export async function sendEmail({
  to,
  subject,
  body,
  patientId,
}: {
  to: string
  subject: string
  body: string
  patientId: string
}) {
  const unsubscribeUrl = `${getBaseUrl()}/api/unsubscribe?id=${patientId}`

  const bodyHtml = body
    .split('\n')
    .filter(Boolean)
    .map((p) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#333;">${p}</p>`)
    .join('')

  const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:'Helvetica Neue',Arial,sans-serif;">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;overflow:hidden;">
    <div style="padding:40px;">
      ${bodyHtml}
      <p style="margin:32px 0 0;font-size:16px;line-height:1.6;color:#333;">
        Warm regards,<br><strong>${CLINIC_NAME}</strong>
      </p>
    </div>
    <div style="padding:20px 40px;background:#f9f9f9;border-top:1px solid #eee;">
      <p style="margin:0;font-size:12px;color:#999;line-height:1.5;">
        You're receiving this because you're a patient at ${CLINIC_NAME}.
        To stop receiving emails, <a href="${unsubscribeUrl}" style="color:#999;">unsubscribe here</a>.
      </p>
    </div>
  </div>
</body>
</html>`

  const { data, error } = await resend.emails.send({
    from: process.env.FROM_EMAIL!,
    to,
    subject,
    html,
    ...(process.env.REPLY_TO_EMAIL ? { replyTo: process.env.REPLY_TO_EMAIL } : {}),
  })

  if (error) throw new Error(`Resend error: ${JSON.stringify(error)}`)
  return data
}
