import Link from 'next/link'
import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import LogoutButton from '@/components/logout-button'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-gray-900">Clinic Admin</span>
          <nav className="flex gap-4">
            <Link href="/dashboard/patients" className="text-sm text-gray-600 hover:text-gray-900">
              Patients
            </Link>
            <Link href="/dashboard/sequences" className="text-sm text-gray-600 hover:text-gray-900">
              Sequences
            </Link>
          </nav>
        </div>
        <LogoutButton />
      </header>
      <main className="flex-1 bg-gray-50 p-6">{children}</main>
    </div>
  )
}
