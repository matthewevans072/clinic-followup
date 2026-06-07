import Groq from 'groq-sdk'
import type { Patient, EmailTemplate } from './types'

// To switch to Anthropic later: replace this with `new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })`
// and use model 'claude-sonnet-4-5'. The function signatures below stay the same.

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! })

export async function generateEmail(
  template: EmailTemplate,
  patient: Patient,
  replacements: Record<string, string> = {}
): Promise<{ subject: string; body: string }> {
  const patientContext = [
    `Patient first name: ${patient.first_name}`,
    `Patient last name: ${patient.last_name}`,
    `Total HBOT sessions completed: ${patient.total_sessions}`,
    `Last session date: ${new Date(patient.last_session_date).toLocaleDateString('en-CA')}`,
  ].join('\n')

  const prompt = `You are writing a follow-up email for a hyperbaric oxygen therapy (HBOT) clinic.

Patient details:
${patientContext}

Subject line instructions: ${template.subject_prompt}

Email body instructions: ${template.body_prompt}

Rules:
- Address the patient by their first name
- Warm, professional tone
- Do NOT include any medical claims or treatment-specific health advice
- Do NOT include a salutation ("Dear X,") or sign-off — body paragraphs only
- Respond with valid JSON only, no markdown fences, exactly like this: {"subject": "...", "body": "..."}`

  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.7,
    max_tokens: 700,
  })

  const text = completion.choices[0]?.message?.content?.trim() ?? '{}'
  const clean = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim()
  const parsed = JSON.parse(clean) as { subject: string; body: string }

  let body = parsed.body
  for (const [key, value] of Object.entries(replacements)) {
    body = body.replaceAll(key, value)
  }

  return { subject: parsed.subject, body }
}

export async function analyzeSentiment(
  text: string
): Promise<'positive' | 'neutral' | 'negative'> {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    messages: [
      {
        role: 'user',
        content: `Classify the sentiment of this patient reply as positive, neutral, or negative. Reply with one word only.\n\nReply: "${text}"`,
      },
    ],
    max_tokens: 10,
  })

  const raw = completion.choices[0]?.message?.content?.trim().toLowerCase() ?? 'neutral'
  if (raw === 'positive' || raw === 'negative') return raw
  return 'neutral'
}
