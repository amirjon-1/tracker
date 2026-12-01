export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PersonPageClient } from './client'
import { getWeekStart, computeStreak } from '@/lib/utils/date'
import { subWeeks, format } from 'date-fns'

interface Props {
  params: Promise<{ id: string }>
}

export default async function PersonPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user: authUser } } = await supabase.auth.getUser()
  const twelveWeeksAgo = format(subWeeks(new Date(), 11), 'yyyy-MM-dd')
  const currentWeek = getWeekStart()

  const [
    { data: profile },
    { data: applications },
    { data: lcEntries },
    { data: prepSessions },
    { data: goals },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', id).single(),
    supabase.from('applications').select('*').eq('user_id', id).order('created_at', { ascending: false }),
    supabase.from('leetcode_entries').select('*').eq('user_id', id).order('solved_date', { ascending: false }),
    supabase.from('prep_sessions').select('*').eq('user_id', id).order('session_date', { ascending: false }),
    supabase.from('weekly_goals').select('*').eq('user_id', id).gte('week_start', twelveWeeksAgo).order('week_start', { ascending: false }),
  ])

  if (!profile) notFound()

  return (
    <PersonPageClient
      profile={profile}
      applications={applications ?? []}
      lcEntries={lcEntries ?? []}
      prepSessions={prepSessions ?? []}
      goals={goals ?? []}
      currentUserId={authUser!.id}
      currentWeek={currentWeek}
      twelveWeeksAgo={twelveWeeksAgo}
    />
  )
}
