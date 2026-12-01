export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { ApplicationsPageClient } from './client'

export default async function ApplicationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: applications }, { data: profiles }] = await Promise.all([
    supabase
      .from('applications')
      .select('*, profiles(*)')
      .order('created_at', { ascending: false }),
    supabase.from('profiles').select('*').order('display_name'),
  ])

  return (
    <ApplicationsPageClient
      applications={applications ?? []}
      profiles={profiles ?? []}
      currentUserId={user!.id}
    />
  )
}
