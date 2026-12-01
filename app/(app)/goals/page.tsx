export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { GoalsPageClient } from './client'
import { getWeekStart } from '@/lib/utils/date'
import { startOfWeek, subWeeks, format } from 'date-fns'

export default async function GoalsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Fetch last 12 weeks of data
  const twelveWeeksAgo = format(subWeeks(new Date(), 11), 'yyyy-MM-dd')
  const thisWeek = getWeekStart()

  const [
    { data: goals },
    { data: lcEntries },
    { data: applications },
    { data: prepSessions },
  ] = await Promise.all([
    supabase
      .from('weekly_goals')
      .select('*')
      .eq('user_id', user!.id)
      .gte('week_start', twelveWeeksAgo)
      .order('week_start', { ascending: false }),
    supabase
      .from('leetcode_entries')
      .select('solved_date, user_id')
      .eq('user_id', user!.id)
      .gte('solved_date', twelveWeeksAgo),
    supabase
      .from('applications')
      .select('applied_date, user_id')
      .eq('user_id', user!.id)
      .gte('applied_date', twelveWeeksAgo),
    supabase
      .from('prep_sessions')
      .select('session_date, user_id')
      .eq('user_id', user!.id)
      .gte('session_date', twelveWeeksAgo),
  ])

  return (
    <GoalsPageClient
      goals={goals ?? []}
      lcEntries={lcEntries ?? []}
      applications={applications ?? []}
      prepSessions={prepSessions ?? []}
      currentUserId={user!.id}
      currentWeek={thisWeek}
    />
  )
}
