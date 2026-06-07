export type SequenceStatus = 'active' | 'paused' | 'completed' | 'flagged'
export type SentimentScore = 'positive' | 'neutral' | 'negative'

export interface Patient {
  id: string
  first_name: string
  last_name: string
  email: string
  phone: string | null
  consent_email: boolean
  consent_sms: boolean
  first_session_date: string
  last_session_date: string
  total_sessions: number
  sequence_status: SequenceStatus
  sentiment_score: SentimentScore | null
  created_at: string
  updated_at: string
}

export interface EmailTemplate {
  id: string
  name: string
  step: number
  days_after_session: number
  subject_prompt: string
  body_prompt: string
  created_at: string
}
