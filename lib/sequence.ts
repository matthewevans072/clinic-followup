import { createClient } from '@supabase/supabase-js'
import { generateEmail } from './ai'
import { sendEmail } from './email'
import { GOOGLE_REVIEW_URL, BOOKING_URL } from './config'
import type { Patient, EmailTemplate } from './types'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function processSequences() {
  const { data: patients, error } = await supabase
    .from('patients')
    .select('*')
    .eq('sequence_status', 'active')
    .eq('consent_email', true)

  if (error) throw error
  if (!patients || patients.length === 0) return []

  const { data: templates } = await supabase
    .from('email_templates')
    .select('*')
    .order('step', { ascending: true })

  if (!templates || templates.length === 0) return []

  const results: Array<{ patient_id: string; step: number; action: string }> = []
  const errors: Array<{ patient_id: string; error: string }> = []

  for (const patient of patients as Patient[]) {
    try {
      const result = await processPatient(patient, templates as EmailTemplate[])
      if (result) results.push(result)
    } catch (err) {
      console.error(`Error processing patient ${patient.id}:`, err)
      errors.push({ patient_id: patient.id, error: String(err) })
    }
  }

  return { results, errors }
}

async function processPatient(patient: Patient, templates: EmailTemplate[]) {
  // Find which steps have already been handled (sent or skipped)
  const { data: handled } = await supabase
    .from('emails_sent')
    .select('template_id, email_templates(step)')
    .eq('patient_id', patient.id)

  const handledSteps = new Set<number>(
    handled?.map((e: any) => e.email_templates?.step).filter(Boolean) ?? []
  )

  for (const template of templates) {
    if (handledSteps.has(template.step)) continue

    // Check timing
    const sendAfter = new Date(patient.last_session_date)
    sendAfter.setDate(sendAfter.getDate() + template.days_after_session)
    if (new Date() < sendAfter) return null // Not time yet for any remaining step

    // Step 3: skip if patient replied negatively
    if (template.step === 3 && patient.sentiment_score === 'negative') {
      await supabase.from('emails_sent').insert({
        patient_id: patient.id,
        template_id: template.id,
        subject: '[skipped]',
        body: 'Step 3 skipped — negative sentiment',
        skipped: true,
      })
      await supabase.from('events').insert({
        patient_id: patient.id,
        type: 'email_skipped',
        metadata: { step: 3, reason: 'negative_sentiment' },
      })
      handledSteps.add(template.step)
      continue
    }

    // Build placeholder replacements
    const referralCode = patient.id.split('-')[0].toUpperCase()
    const replacements: Record<string, string> = {
      '[GOOGLE_REVIEW_LINK]': GOOGLE_REVIEW_URL,
      '[BOOKING_LINK]': BOOKING_URL,
      '[REFERRAL_CODE]': referralCode,
    }

    // Generate and send
    const { subject, body } = await generateEmail(template, patient, replacements)
    await sendEmail({ to: patient.email, subject, body, patientId: patient.id })

    const { data: emailRecord } = await supabase
      .from('emails_sent')
      .insert({ patient_id: patient.id, template_id: template.id, subject, body })
      .select()
      .single()

    await supabase.from('events').insert({
      patient_id: patient.id,
      type: 'email_sent',
      metadata: { step: template.step, template_name: template.name, email_id: emailRecord?.id },
    })

    if (template.step === templates[templates.length - 1].step) {
      await supabase.from('patients').update({ sequence_status: 'completed' }).eq('id', patient.id)
    }

    return { patient_id: patient.id, step: template.step, action: 'sent' }
  }

  // All steps handled
  await supabase.from('patients').update({ sequence_status: 'completed' }).eq('id', patient.id)
  return { patient_id: patient.id, step: -1, action: 'completed' }
}
