'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function SequencesPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ processed: number; results: Array<{ patient_id: string; step: number; action: string }>; errors: Array<{ patient_id: string; error: string }> } | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function runSequences() {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch('/api/admin/run-sequence', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Unknown error')
      setResult(data)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Email Sequences</h1>
      <Card>
        <CardHeader>
          <CardTitle>Run sequence now</CardTitle>
          <CardDescription>
            Manually trigger the email processor. In production this runs automatically at 9 AM UTC every day via Vercel Cron.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={runSequences} disabled={loading}>
            {loading ? 'Processing…' : 'Run sequences now'}
          </Button>

          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

          {result && (
            <div className="mt-4">
              <p className="text-sm font-medium text-green-700">
                Done — {result.processed} email{result.processed !== 1 ? 's' : ''} processed.
              </p>
              {result.results.length > 0 && (
                <ul className="mt-2 text-sm text-gray-600 space-y-1">
                  {result.results.map((r, i) => (
                    <li key={i}>
                      Patient {r.patient_id.slice(0, 8)}… — Step {r.step} ({r.action})
                    </li>
                  ))}
                </ul>
              )}
              {result.processed === 0 && result.errors.length === 0 && (
                <p className="mt-1 text-sm text-gray-500">No emails were due today.</p>
              )}
              {result.errors.length > 0 && (
                <div className="mt-3">
                  <p className="text-sm font-medium text-red-700">Errors ({result.errors.length}):</p>
                  <ul className="mt-1 text-sm text-red-600 space-y-1">
                    {result.errors.map((e, i) => (
                      <li key={i}>Patient {e.patient_id.slice(0, 8)}…: {e.error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
