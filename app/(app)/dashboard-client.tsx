'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { formatRelative } from '@/lib/utils/date'
import { computeStreak } from '@/lib/utils/date'
import { UserAvatar } from '@/components/common/user-avatar'
import { Progress } from '@/components/ui/progress'
import type { Database } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']
type WeeklyGoal = Database['public']['Tables']['weekly_goals']['Row']

interface Props {
  profiles: Profile[]
  goals: WeeklyGoal[]
  lcEntries: { user_id: string; solved_date: string; difficulty: string; created_at: string }[]
  applications: { user_id: string; applied_date: string | null; status: string; created_at: string }[]
  prepSessions: { user_id: string; session_date: string; type: string; title: string; created_at: string }[]
  recentLc: { id: string; user_id: string; problem_name: string; difficulty: string; created_at: string; profiles: Profile }[]
  recentApps: { id: string; user_id: string; company: string; role: string; status: string; created_at: string; profiles: Profile }[]
  recentPrep: { id: string; user_id: string; title: string; type: string; created_at: string; profiles: Profile }[]
  currentUserId: string
  currentWeek: string
}

function countInWeek(dates: string[], weekStart: string): number {
  const start = new Date(weekStart + 'T00:00:00')
  const end = new Date(start.getTime() + 7 * 86400000)
  return dates.filter(d => { const dt = new Date(d); return dt >= start && dt < end }).length
}

export function DashboardClient({
  profiles,
  goals,
  lcEntries,
  applications,
  prepSessions,
  recentLc,
  recentApps,
  recentPrep,
  currentUserId,
  currentWeek,
}: Props) {
  const leaderboard = useMemo(() => {
    return profiles.map(profile => {
      const myGoal = goals.find(g => g.user_id === profile.id && g.week_start === currentWeek)
      const myLcDates = lcEntries.filter(e => e.user_id === profile.id).map(e => e.solved_date)
      const myAppDates = applications.filter(a => a.user_id === profile.id && a.applied_date).map(a => a.applied_date!)
      const myPrepDates = prepSessions.filter(s => s.user_id === profile.id).map(s => s.session_date)

      const weekProblems = countInWeek(myLcDates, currentWeek)
      const weekApps = countInWeek(myAppDates, currentWeek)
      const weekPrep = countInWeek(myPrepDates, currentWeek)

      // Streak: consecutive days with LC entry or prep session
      const activityDates = [...myLcDates, ...myPrepDates]
      const streak = computeStreak(activityDates)

      return {
        profile,
        weekProblems,
        weekApps,
        weekPrep,
        streak,
        goal: myGoal,
      }
    }).sort((a, b) => (b.weekProblems + b.weekApps + b.weekPrep) - (a.weekProblems + a.weekApps + a.weekPrep))
  }, [profiles, goals, lcEntries, applications, prepSessions, currentWeek])

  // Activity feed merged and sorted
  const activityFeed = useMemo(() => {
    const feed = [
      ...recentLc.map(e => ({
        id: e.id,
        type: 'leetcode' as const,
        user: e.profiles,
        text: `solved ${e.problem_name}`,
        badge: e.difficulty,
        createdAt: e.created_at,
      })),
      ...recentApps.map(a => ({
        id: a.id,
        type: 'application' as const,
        user: a.profiles,
        text: `applied to ${a.company} — ${a.role}`,
        badge: a.status,
        createdAt: a.created_at,
      })),
      ...recentPrep.map(s => ({
        id: s.id,
        type: 'prep' as const,
        user: s.profiles,
        text: `logged "${s.title}"`,
        badge: s.type.replace('_', ' '),
        createdAt: s.created_at,
      })),
    ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    return feed.slice(0, 15)
  }, [recentLc, recentApps, recentPrep])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#222222]">Team Dashboard</h1>
        <p className="text-[#717171] text-sm mt-1">
          Week of {format(new Date(currentWeek + 'T00:00:00'), 'MMMM d, yyyy')}
        </p>
      </div>

      {/* Leaderboard */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
        <h2 className="font-semibold text-[#222222] mb-5">This week&apos;s leaderboard</h2>
        <div className="space-y-5">
          {leaderboard.map(({ profile, weekProblems, weekApps, weekPrep, streak, goal }, i) => (
            <div key={profile.id} className="flex items-center gap-4">
              <span className="text-sm font-medium text-[#717171] w-5">#{i + 1}</span>
              <Link href={`/people/${profile.id}`}>
                <UserAvatar name={profile.display_name} color={profile.avatar_color} size="md" />
              </Link>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                  <Link href={`/people/${profile.id}`} className="font-medium text-sm text-[#222222] hover:text-[#FF385C]">
                    {profile.display_name}
                    {profile.id === currentUserId && <span className="text-xs text-[#717171] ml-1">(you)</span>}
                  </Link>
                  <div className="flex items-center gap-3 text-xs text-[#717171]">
                    <span>🔥 {streak}d streak</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#717171]">LC</span>
                      <span className="text-[#222222]">{weekProblems}{goal ? `/${goal.target_problems}` : ''}</span>
                    </div>
                    <Progress
                      value={goal?.target_problems ? Math.min(100, (weekProblems / goal.target_problems) * 100) : 0}
                      className="h-1.5"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#717171]">Apps</span>
                      <span className="text-[#222222]">{weekApps}{goal ? `/${goal.target_applications}` : ''}</span>
                    </div>
                    <Progress
                      value={goal?.target_applications ? Math.min(100, (weekApps / goal.target_applications) * 100) : 0}
                      className="h-1.5"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#717171]">Prep</span>
                      <span className="text-[#222222]">{weekPrep}{goal ? `/${goal.target_prep_sessions}` : ''}</span>
                    </div>
                    <Progress
                      value={goal?.target_prep_sessions ? Math.min(100, (weekPrep / goal.target_prep_sessions) * 100) : 0}
                      className="h-1.5"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activity feed */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
        <h2 className="font-semibold text-[#222222] mb-5">Recent activity</h2>
        {activityFeed.length === 0 ? (
          <p className="text-[#717171] text-sm">No activity yet — start logging!</p>
        ) : (
          <div className="space-y-4">
            {activityFeed.map(item => (
              <div key={`${item.type}-${item.id}`} className="flex items-start gap-3">
                <UserAvatar
                  name={item.user?.display_name ?? '?'}
                  color={item.user?.avatar_color ?? '#ccc'}
                  size="sm"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[#222222]">
                    <Link href={`/people/${item.user?.id}`} className="font-medium hover:text-[#FF385C]">
                      {item.user?.display_name}
                    </Link>
                    {' '}{item.text}
                  </p>
                  <p className="text-xs text-[#717171] mt-0.5">{formatRelative(item.createdAt)}</p>
                </div>
                <span className="text-xs bg-gray-100 text-[#717171] px-2 py-0.5 rounded-full whitespace-nowrap">
                  {item.badge}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
