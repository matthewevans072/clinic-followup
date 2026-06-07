'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'

export default function AddPatientForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const form = e.currentTarget
    const data = {
      first_name: (form.elements.namedItem('first_name') as HTMLInputElement).value.trim(),
      last_name: (form.elements.namedItem('last_name') as HTMLInputElement).value.trim(),
      email: (form.elements.namedItem('email') as HTMLInputElement).value.trim(),
      phone: (form.elements.namedItem('phone') as HTMLInputElement).value.trim() || null,
      consent_email: (form.elements.namedItem('consent_email') as HTMLInputElement).checked,
      consent_sms: (form.elements.namedItem('consent_sms') as HTMLInputElement).checked,
      first_session_date: (form.elements.namedItem('first_session_date') as HTMLInputElement).value,
      last_session_date: (form.elements.namedItem('last_session_date') as HTMLInputElement).value,
      total_sessions: Number((form.elements.namedItem('total_sessions') as HTMLInputElement).value),
    }

    const supabase = createClient()
    const { error } = await supabase.from('patients').insert(data)

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/dashboard/patients')
    router.refresh()
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="first_name">First name</Label>
              <Input id="first_name" name="first_name" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="last_name">Last name</Label>
              <Input id="last_name" name="last_name" required />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required />
          </div>

          <div className="space-y-1">
            <Label htmlFor="phone">Phone (optional)</Label>
            <Input id="phone" name="phone" type="tel" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="first_session_date">First session date</Label>
              <Input id="first_session_date" name="first_session_date" type="date" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="last_session_date">Last session date</Label>
              <Input id="last_session_date" name="last_session_date" type="date" required />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="total_sessions">Total sessions</Label>
            <Input
              id="total_sessions"
              name="total_sessions"
              type="number"
              min="1"
              defaultValue="1"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label>Consent</Label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="consent_email" className="h-4 w-4 rounded border-gray-300" />
              Patient consents to email follow-ups
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="consent_sms" className="h-4 w-4 rounded border-gray-300" />
              Patient consents to SMS
            </label>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving…' : 'Add patient'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/dashboard/patients')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
