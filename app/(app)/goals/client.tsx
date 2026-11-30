'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format, startOfWeek, subWeeks } from 'date-fns'
import { upsertWeeklyGoals } from '@/lib/actions/goals'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import type { Database } from '@/types/database'

type WeeklyGoal = Database['public']['Tables']['weekly_goals']['Row']

const schema = z.object({
  target_problems: z.number().int().min(0),
  target_applications: z.number().int().min(0),
  target_prep_sessions: z.number().int().min(0),
})

type FormData = z.infer<typeof schema>

interface Props {
  goals: WeeklyGoal[]
  lcEntries: { solved_date: string; user_id: string }[]
  applications: { applied_date: string | null; user_id: string }[]
  prepSessions: { session_date: string; user_id: string }[]
  currentUserId: string
  currentWeek: string
}

function getWeekStart(weekOffset: number): string {
  return format(startOfWeek(subWeeks(new Date(), weekOffset), { weekStartsOn: 1 }), 'yyyy-MM-dd')
}

function countInWeek<T extends { [key: string]: unknown }>(
  items: T[],
  dateKey: keyof T,
  weekStart: string
): number {
  const start = new Date(weekStart)
  const end = new Date(start.getTime() + 7 * 86400000)
  return items.filter(item => {
    const d = item[dateKey] as string | null
    if (!d) return false
    const date = new Date(d)
    return date >= start && date < end
  }).length
}

export function GoalsPageClient({ goals, lcEntries, applications, prepSessions, currentUserId, currentWeek }: Props) {
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)

  const thisWeekGoal = goals.find(g => g.week_start === currentWeek)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      target_problems: thisWeekGoal?.target_problems ?? 10,
      target_applications: thisWeekGoal?.target_applications ?? 5,
      target_prep_sessions: thisWeekGoal?.target_prep_sessions ?? 3,
    },
  })

  async function onSubmit(data: FormData) {
    setError('')
    setSaved(false)
    setLoading(true)
    const result = await upsertWeeklyGoals({ ...data, week_start: currentWeek })
    if (result?.error) {
      setError(result.error)
    } else {
      setSaved(true)
    }
    setLoading(false)
  }

  // Build 12-week history
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const weekStart = getWeekStart(i)
    const goal = goals.find(g => g.week_start === weekStart)
    const actual = {
      problems: countInWeek(lcEntries, 'solved_date', weekStart),
      applications: countInWeek(applications, 'applied_date', weekStart),
      prep: countInWeek(prepSessions, 'session_date', weekStart),
    }
    const hit = goal
      ? actual.problems >= goal.target_problems &&
        actual.applications >= goal.target_applications &&
        actual.prep >= goal.target_prep_sessions
      : null

    return { weekStart, goal, actual, hit, isCurrent: i === 0 }
  })

  const thisWeek = weeks[0]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#222222]">Weekly Goals</h1>
        <p className="text-[#717171] text-sm mt-1">Set targets for this week and track your history</p>
      </div>

      {/* This week's goals form */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
        <h2 className="font-semibold text-[#222222] mb-4">
          This week&apos;s targets
          <span className="text-sm text-[#717171] font-normal ml-2">
            {format(new Date(currentWeek + 'T00:00:00'), 'MMM d')}
          </span>
        </h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label>LeetCode problems</Label>
              <Input type="number" {...register('target_problems', { valueAsNumber: true })} min={0} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label>Applications</Label>
              <Input type="number" {...register('target_applications', { valueAsNumber: true })} min={0} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label>Prep sessions</Label>
              <Input type="number" {...register('target_prep_sessions', { valueAsNumber: true })} min={0} className="rounded-xl" />
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {saved && <p className="text-sm text-green-600">Goals saved!</p>}
          <Button type="submit" disabled={loading} className="rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold">
            {loading ? 'Saving…' : 'Save goals'}
          </Button>
        </form>

        {thisWeekGoal && (
          <div className="mt-6 space-y-4">
            <h3 className="font-medium text-[#222222]">This week&apos;s progress</h3>
            {[
              { label: 'LeetCode problems', actual: thisWeek.actual.problems, target: thisWeekGoal.target_problems },
              { label: 'Applications', actual: thisWeek.actual.applications, target: thisWeekGoal.target_applications },
              { label: 'Prep sessions', actual: thisWeek.actual.prep, target: thisWeekGoal.target_prep_sessions },
            ].map(({ label, actual, target }) => (
              <div key={label} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-[#222222]">{label}</span>
                  <span className="text-[#717171]">{actual} / {target}</span>
                </div>
                <Progress
                  value={target > 0 ? Math.min(100, (actual / target) * 100) : 0}
                  className="h-2"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 12-week history */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
        <h2 className="font-semibold text-[#222222] mb-4">12-week history</h2>
        <div className="space-y-3">
          {weeks.map(({ weekStart, goal, actual, hit, isCurrent }) => (
            <div
              key={weekStart}
              className={`flex items-center gap-4 p-4 rounded-xl border ${
                isCurrent ? 'border-[#FF385C] bg-[#FFF0F3]' : 'border-[#EBEBEB]'
              }`}
            >
              <div className="w-24 flex-shrink-0">
                <p className="text-sm font-medium text-[#222222]">
                  {format(new Date(weekStart + 'T00:00:00'), 'MMM d')}
                </p>
                {isCurrent && <p className="text-xs text-[#FF385C]">This week</p>}
              </div>

              <div className="flex-1 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-lg font-bold text-[#222222]">{actual.problems}</p>
                  <p className="text-xs text-[#717171]">{goal ? `/${goal.target_problems}` : ''} LC</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-[#222222]">{actual.applications}</p>
                  <p className="text-xs text-[#717171]">{goal ? `/${goal.target_applications}` : ''} apps</p>
                </div>
                <div>
                  <p className="text-lg font-bold text-[#222222]">{actual.prep}</p>
                  <p className="text-xs text-[#717171]">{goal ? `/${goal.target_prep_sessions}` : ''} prep</p>
                </div>
              </div>

              <div className="flex-shrink-0">
                {hit === true && <span className="text-green-600 text-lg" title="Goal hit">✓</span>}
                {hit === false && <span className="text-red-400 text-lg" title="Goal missed">✗</span>}
                {hit === null && <span className="text-[#EBEBEB] text-lg">—</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
