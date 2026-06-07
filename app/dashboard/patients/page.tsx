import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const statusColors: Record<string, string> = {
  active: 'bg-green-100 text-green-800',
  paused: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-gray-100 text-gray-800',
  flagged: 'bg-red-100 text-red-800',
}

export default async function PatientsPage() {
  const supabase = await createClient()
  const { data: patients, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">Patients</h1>
        <Link href="/dashboard/patients/new" className={cn(buttonVariants())}>
          + Add patient
        </Link>
      </div>

      {error && (
        <p className="text-red-600 mb-4">
          Failed to load patients. Make sure your Supabase environment variables are set.
        </p>
      )}

      {patients && patients.length === 0 && (
        <p className="text-gray-500 text-center py-12">
          No patients yet.{' '}
          <Link href="/dashboard/patients/new" className="underline">
            Add the first one.
          </Link>
        </p>
      )}

      {patients && patients.length > 0 && (
        <div className="bg-white rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Last session</TableHead>
                <TableHead>Sessions</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Sentiment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {patients.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">
                    {p.first_name} {p.last_name}
                  </TableCell>
                  <TableCell className="text-gray-600">{p.email}</TableCell>
                  <TableCell className="text-gray-600">{p.phone ?? '—'}</TableCell>
                  <TableCell className="text-gray-600">
                    {new Date(p.last_session_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-gray-600">{p.total_sessions}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[p.sequence_status] ?? ''}`}
                    >
                      {p.sequence_status}
                    </span>
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {p.sentiment_score ?? '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
