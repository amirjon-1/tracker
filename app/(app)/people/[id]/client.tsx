'use client'

import { useState } from 'react'
import Link from 'next/link'
import { format, startOfWeek, subWeeks } from 'date-fns'
import { formatDate } from '@/lib/utils/date'
import { computeStreak } from '@/lib/utils/date'
import { UserAvatar } from '@/components/common/user-avatar'
import { StatusPill } from '@/components/common/status-pill'
import { Progress } from '@/components/ui/progress'
import type { Database, ApplicationStatus, LeetcodeDifficulty } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']
type Application = Database['public']['Tables']['applications']['Row']
type LeetcodeEntry = Database['public']['Tables']['leetcode_entries']['Row']
type PrepSession = Database['public']['Tables']['prep_sessions']['Row']
type WeeklyGoal = Database['public']['Tables']['weekly_goals']['Row']

type Tab = 'overview' | 'applications' | 'leetcode' | 'prep'

const DIFFICULTY_COLORS: Record<LeetcodeDifficulty, string> = {
  easy: 'text-green-600 bg-green-50',
  medium: 'text-yellow-600 bg-yellow-50',
  hard: 'text-red-600 bg-red-50',
}

const TYPE_LABELS: Record<string, string> = {
  mock_interview: '🎤 Mock Interview',
  behavioral: '💬 Behavioral',
  system_design: '🏗️ System Design',
  resume: '📄 Resume',
  networking: '🤝 Networking',
  other: '📌 Other',
}

const STATUS_ORDER: ApplicationStatus[] = ['offer', 'onsite', 'phone', 'oa', 'applied', 'wishlist', 'rejected', 'withdrawn']

function getWeekStartStr(weekOffset: number): string {
  return format(startOfWeek(subWeeks(new Date(), weekOffset), { weekStartsOn: 1 }), 'yyyy-MM-dd')
}

function countInWeek(dates: (string | null)[], weekStart: string): number {
  const start = new Date(weekStart + 'T00:00:00')
  const end = new Date(start.getTime() + 7 * 86400000)
  return dates.filter(d => { if (!d) return false; const dt = new Date(d); return dt >= start && dt < end }).length
}

interface Props {
  profile: Profile
  applications: Application[]
  lcEntries: LeetcodeEntry[]
  prepSessions: PrepSession[]
  goals: WeeklyGoal[]
  currentUserId: string
  currentWeek: string
  twelveWeeksAgo: string
}

export function PersonPageClient({ profile, applications, lcEntries, prepSessions, goals, currentUserId, currentWeek, twelveWeeksAgo }: Props) {
  const [tab, setTab] = useState<Tab>('overview')
  const isOwnProfile = profile.id === currentUserId

  // Stats
  const streak = computeStreak([...lcEntries.map(e => e.solved_date), ...prepSessions.map(s => s.session_date)])
  const easyCount = lcEntries.filter(e => e.difficulty === 'easy').length
  const mediumCount = lcEntries.filter(e => e.difficulty === 'medium').length
  const hardCount = lcEntries.filter(e => e.difficulty === 'hard').length
  const totalSolved = lcEntries.length
  const offerCount = applications.filter(a => a.status === 'offer').length
  const appliedCount = applications.filter(a => a.status !== 'wishlist').length

  // 12-week goal history
  const weekHistory = Array.from({ length: 12 }, (_, i) => {
    const ws = getWeekStartStr(i)
    const goal = goals.find(g => g.week_start === ws)
    const actual = {
      problems: countInWeek(lcEntries.map(e => e.solved_date), ws),
      applications: countInWeek(applications.map(a => a.applied_date), ws),
      prep: countInWeek(prepSessions.map(s => s.session_date), ws),
    }
    const hit = goal
      ? actual.problems >= goal.target_problems &&
        actual.applications >= goal.target_applications &&
        actual.prep >= goal.target_prep_sessions
      : null
    return { ws, goal, actual, hit, isCurrent: i === 0 }
  })

  const thisWeekGoal = goals.find(g => g.week_start === currentWeek)
  const thisWeek = weekHistory[0]

  const tabs: { key: Tab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'applications', label: `Applications (${applications.length})` },
    { key: 'leetcode', label: `LeetCode (${totalSolved})` },
    { key: 'prep', label: `Prep (${prepSessions.length})` },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
        <div className="flex items-center gap-5">
          <UserAvatar name={profile.display_name} color={profile.avatar_color} size="lg" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-[#222222]">{profile.display_name}</h1>
              {isOwnProfile && (
                <Link href="/settings" className="text-xs text-[#FF385C] border border-[#FF385C] px-2 py-0.5 rounded-full hover:bg-[#FFF0F3]">
                  Edit profile
                </Link>
              )}
              {profile.role === 'admin' && (
                <span className="text-xs bg-gray-100 text-[#717171] px-2 py-0.5 rounded-full">admin</span>
              )}
            </div>
            <p className="text-sm text-[#717171] mt-1">Member since {format(new Date(profile.created_at), 'MMMM yyyy')}</p>
          </div>
        </div>

        {/* Quick stats */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-xl font-bold text-[#222222]">{streak}</p>
            <p className="text-xs text-[#717171] mt-0.5">Day streak 🔥</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-xl font-bold text-[#222222]">{totalSolved}</p>
            <p className="text-xs text-[#717171] mt-0.5">LC solved</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-xl font-bold text-[#222222]">{appliedCount}</p>
            <p className="text-xs text-[#717171] mt-0.5">Applications</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-xl">
            <p className="text-xl font-bold text-[#FF385C]">{offerCount}</p>
            <p className="text-xs text-[#717171] mt-0.5">Offers 🎉</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              tab === t.key
                ? 'bg-[#FF385C] text-white'
                : 'text-[#717171] hover:text-[#222222] hover:bg-gray-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {/* LC difficulty breakdown */}
          <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
            <h2 className="font-semibold text-[#222222] mb-4">LeetCode breakdown</h2>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Easy', count: easyCount, color: 'text-green-600' },
                { label: 'Medium', count: mediumCount, color: 'text-yellow-600' },
                { label: 'Hard', count: hardCount, color: 'text-red-600' },
              ].map(({ label, count, color }) => (
                <div key={label} className="text-center p-4 bg-gray-50 rounded-xl">
                  <p className={`text-2xl font-bold ${color}`}>{count}</p>
                  <p className="text-xs text-[#717171] mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* This week progress */}
          {thisWeekGoal && (
            <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
              <h2 className="font-semibold text-[#222222] mb-4">This week&apos;s progress</h2>
              <div className="space-y-3">
                {[
                  { label: 'LeetCode', actual: thisWeek.actual.problems, target: thisWeekGoal.target_problems },
                  { label: 'Applications', actual: thisWeek.actual.applications, target: thisWeekGoal.target_applications },
                  { label: 'Prep sessions', actual: thisWeek.actual.prep, target: thisWeekGoal.target_prep_sessions },
                ].map(({ label, actual, target }) => (
                  <div key={label}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-[#222222]">{label}</span>
                      <span className="text-[#717171]">{actual} / {target}</span>
                    </div>
                    <Progress value={target > 0 ? Math.min(100, (actual / target) * 100) : 0} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 12-week goal history */}
          <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
            <h2 className="font-semibold text-[#222222] mb-4">12-week goal history</h2>
            <div className="space-y-2">
              {weekHistory.map(({ ws, goal, actual, hit, isCurrent }) => (
                <div key={ws} className={`flex items-center gap-4 p-3 rounded-xl ${isCurrent ? 'bg-[#FFF0F3] border border-[#FF385C]' : 'border border-[#EBEBEB]'}`}>
                  <div className="w-20 flex-shrink-0">
                    <p className="text-xs font-medium text-[#222222]">{format(new Date(ws + 'T00:00:00'), 'MMM d')}</p>
                  </div>
                  <div className="flex-1 grid grid-cols-3 gap-1 text-center">
                    <p className="text-xs text-[#222222]"><span className="font-medium">{actual.problems}</span>{goal ? `/${goal.target_problems}` : ''} LC</p>
                    <p className="text-xs text-[#222222]"><span className="font-medium">{actual.applications}</span>{goal ? `/${goal.target_applications}` : ''} apps</p>
                    <p className="text-xs text-[#222222]"><span className="font-medium">{actual.prep}</span>{goal ? `/${goal.target_prep_sessions}` : ''} prep</p>
                  </div>
                  <div className="flex-shrink-0 w-5 text-center">
                    {hit === true && <span className="text-green-600 text-sm">✓</span>}
                    {hit === false && <span className="text-red-400 text-sm">✗</span>}
                    {hit === null && <span className="text-[#EBEBEB] text-sm">—</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Applications tab */}
      {tab === 'applications' && (
        <div className="space-y-3">
          {applications.length === 0 ? (
            <div className="text-center py-16 text-[#717171]">No applications yet.</div>
          ) : (
            [...applications]
              .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status))
              .map(app => (
                <div key={app.id} className="bg-white rounded-2xl border border-[#EBEBEB] p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#222222]">{app.company}</p>
                      <p className="text-sm text-[#717171]">{app.role}</p>
                      <div className="flex items-center gap-2 mt-2 flex-wrap">
                        <StatusPill status={app.status} />
                        {app.applied_date && (
                          <span className="text-xs text-[#717171]">Applied {formatDate(app.applied_date)}</span>
                        )}
                        {app.location && <span className="text-xs text-[#717171]">{app.location}</span>}
                        {app.referral && <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">Referral</span>}
                      </div>
                    </div>
                    {app.link && (
                      <a href={app.link} target="_blank" rel="noopener noreferrer" className="text-xs text-[#FF385C] hover:underline flex-shrink-0">
                        View job
                      </a>
                    )}
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {/* LeetCode tab */}
      {tab === 'leetcode' && (
        <div className="space-y-3">
          {lcEntries.length === 0 ? (
            <div className="text-center py-16 text-[#717171]">No LeetCode entries yet.</div>
          ) : (
            lcEntries.map(entry => (
              <div key={entry.id} className="bg-white rounded-2xl border border-[#EBEBEB] p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${DIFFICULTY_COLORS[entry.difficulty]}`}>
                    {entry.difficulty}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[#222222]">
                      {entry.problem_url ? (
                        <a href={entry.problem_url} target="_blank" rel="noopener noreferrer" className="hover:text-[#FF385C]">
                          {entry.problem_name}
                        </a>
                      ) : entry.problem_name}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-[#717171]">{formatDate(entry.solved_date)}</span>
                      <span className="text-xs text-[#717171]">{entry.outcome.replace(/_/g, ' ')}</span>
                      {entry.time_minutes && <span className="text-xs text-[#717171]">{entry.time_minutes} min</span>}
                    </div>
                    {entry.topics.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {entry.topics.slice(0, 4).map(t => (
                          <span key={t} className="text-xs bg-gray-100 text-[#717171] px-2 py-0.5 rounded-full">{t}</span>
                        ))}
                        {entry.topics.length > 4 && (
                          <span className="text-xs text-[#717171]">+{entry.topics.length - 4}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Prep tab */}
      {tab === 'prep' && (
        <div className="space-y-3">
          {prepSessions.length === 0 ? (
            <div className="text-center py-16 text-[#717171]">No prep sessions yet.</div>
          ) : (
            prepSessions.map(session => (
              <div key={session.id} className="bg-white rounded-2xl border border-[#EBEBEB] p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="text-xs bg-gray-100 text-[#717171] px-2 py-1 rounded-full whitespace-nowrap">
                    {TYPE_LABELS[session.type] ?? session.type}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[#222222]">{session.title}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs text-[#717171]">{formatDate(session.session_date)}</span>
                      {session.duration_minutes && (
                        <span className="text-xs text-[#717171]">{session.duration_minutes} min</span>
                      )}
                    </div>
                    {session.notes && <p className="text-sm text-[#717171] mt-1">{session.notes}</p>}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
