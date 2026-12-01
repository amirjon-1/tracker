export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { PrepPageClient } from './client'

export default async function PrepPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: sessions }, { data: profiles }] = await Promise.all([
    supabase
      .from('prep_sessions')
      .select('*, profiles(*)')
      .order('session_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase.from('profiles').select('*').order('display_name'),
  ])

  return (
    <PrepPageClient
      sessions={sessions ?? []}
      profiles={profiles ?? []}
      currentUserId={user!.id}
    />
  )
}
