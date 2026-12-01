export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { LeetcodePageClient } from './client'

export default async function LeetcodePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: entries }, { data: profiles }] = await Promise.all([
    supabase
      .from('leetcode_entries')
      .select('*, profiles(*)')
      .order('solved_date', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase.from('profiles').select('*').order('display_name'),
  ])

  return (
    <LeetcodePageClient
      entries={entries ?? []}
      profiles={profiles ?? []}
      currentUserId={user!.id}
    />
  )
}
