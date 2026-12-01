export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { AdminPageClient } from './client'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/')

  // Fetch all auth users via admin client
  const admin = createAdminClient()
  const { data: { users: authUsers } } = await admin.auth.admin.listUsers()

  const { data: profiles } = await supabase.from('profiles').select('*').order('display_name')

  // Merge auth users with profiles to get last sign in
  const usersWithActivity = (profiles ?? []).map(p => {
    const authUser = authUsers?.find(u => u.id === p.id)
    return {
      ...p,
      email: authUser?.email ?? '',
      last_sign_in_at: authUser?.last_sign_in_at ?? null,
      confirmed_at: authUser?.confirmed_at ?? null,
    }
  })

  return (
    <AdminPageClient
      users={usersWithActivity}
      currentUserId={user.id}
    />
  )
}
