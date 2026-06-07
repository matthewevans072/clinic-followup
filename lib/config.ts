export function getBaseUrl(): string {
  if (process.env.APP_URL) return process.env.APP_URL
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

export const CLINIC_NAME = process.env.CLINIC_NAME || 'Our Clinic'
export const GOOGLE_REVIEW_URL = process.env.GOOGLE_REVIEW_URL || '#'
export const BOOKING_URL = process.env.BOOKING_URL || '#'
