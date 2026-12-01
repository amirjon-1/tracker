export const dynamic = 'force-dynamic'

import { createClient } from '@/lib/supabase/server'
import { DashboardClient } from './dashboard-client'
import { getWeekStart } from '@/lib/utils/date'
import { subWeeks, format } from 'date-fns'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const thisWeek = getWeekStart()
  const twelveWeeksAgo = format(subWeeks(new Date(), 11), 'yyyy-MM-dd')

  const [
    { data: profiles },
    { data: goals },
    { data: lcEntries },
    { data: applications },
    { data: prepSessions },
  ] = await Promise.all([
    supabase.from('profiles').select('*').order('display_name'),
    supabase.from('weekly_goals').select('*').gte('week_start', twelveWeeksAgo),
    supabase.from('leetcode_entries').select('user_id, solved_date, difficulty, created_at').gte('solved_date', twelveWeeksAgo),
    supabase.from('applications').select('user_id, applied_date, status, created_at').gte('applied_date', thisWeek).not('applied_date', 'is', null),
    supabase.from('prep_sessions').select('user_id, session_date, type, title, created_at').gte('session_date', twelveWeeksAgo),
  ])

  // Activity feed: recent across all types
  const { data: recentLc } = await supabase
    .from('leetcode_entries')
    .select('id, user_id, problem_name, difficulty, created_at, profiles(*)')
    .order('created_at', { ascending: false })
    .limit(10)

  const { data: recentApps } = await supabase
    .from('applications')
    .select('id, user_id, company, role, status, created_at, profiles(*)')
    .order('created_at', { ascending: false })
    .limit(10)

  const { data: recentPrep } = await supabase
    .from('prep_sessions')
    .select('id, user_id, title, type, created_at, profiles(*)')
    .order('created_at', { ascending: false })
    .limit(10)

  return (
    <DashboardClient
      profiles={profiles ?? []}
      goals={goals ?? []}
      lcEntries={lcEntries ?? []}
      applications={applications ?? []}
      prepSessions={prepSessions ?? []}
      recentLc={recentLc ?? []}
      recentApps={recentApps ?? []}
      recentPrep={recentPrep ?? []}
      currentUserId={user!.id}
      currentWeek={thisWeek}
    />
  )
}
