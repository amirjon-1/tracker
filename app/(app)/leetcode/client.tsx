'use client'

import { useState } from 'react'
import { LeetcodeForm } from '@/components/leetcode/leetcode-form'
import { LeetcodeTable } from '@/components/leetcode/leetcode-table'
import { LeetcodeHeatmap } from '@/components/leetcode/heatmap'
import { DifficultyBadge } from '@/components/leetcode/difficulty-badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { Database } from '@/types/database'

type LeetcodeEntry = Database['public']['Tables']['leetcode_entries']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']

interface Props {
  entries: (LeetcodeEntry & { profiles: Profile })[]
  profiles: Profile[]
  currentUserId: string
}

export function LeetcodePageClient({ entries, profiles, currentUserId }: Props) {
  const [open, setOpen] = useState(false)
  const [filterUser, setFilterUser] = useState(currentUserId)
  const [filterDifficulty, setFilterDifficulty] = useState('')
  const [filterTopic, setFilterTopic] = useState('')

  const myEntries = entries.filter(e => e.user_id === currentUserId)
  const myDates = myEntries.map(e => e.solved_date)

  const stats = {
    easy: entries.filter(e => e.user_id === currentUserId && e.difficulty === 'easy').length,
    medium: entries.filter(e => e.user_id === currentUserId && e.difficulty === 'medium').length,
    hard: entries.filter(e => e.user_id === currentUserId && e.difficulty === 'hard').length,
  }

  const topicCounts: Record<string, number> = {}
  myEntries.forEach(e => e.topics.forEach(t => { topicCounts[t] = (topicCounts[t] ?? 0) + 1 }))
  const topTopics = Object.entries(topicCounts).sort((a, b) => b[1] - a[1]).slice(0, 8)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#222222]">LeetCode</h1>
          <p className="text-[#717171] text-sm mt-1">Track your problem-solving progress</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold px-5" />}>
            + Log problem
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
            <DialogHeader>
              <DialogTitle>Log a problem</DialogTitle>
            </DialogHeader>
            <LeetcodeForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(['easy', 'medium', 'hard'] as const).map(d => (
          <div key={d} className="bg-white rounded-2xl border border-[#EBEBEB] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <DifficultyBadge difficulty={d} />
              <span className="text-3xl font-bold text-[#222222]">{stats[d]}</span>
            </div>
            <p className="text-xs text-[#717171]">{d.charAt(0).toUpperCase() + d.slice(1)} problems solved</p>
          </div>
        ))}
      </div>

      {/* Heatmap */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
        <h2 className="font-semibold text-[#222222] mb-4">Activity — last 6 months</h2>
        <LeetcodeHeatmap dates={myDates} />
      </div>

      {/* Topic breakdown */}
      {topTopics.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
          <h2 className="font-semibold text-[#222222] mb-4">Top topics</h2>
          <div className="space-y-3">
            {topTopics.map(([topic, count]) => (
              <div key={topic} className="flex items-center gap-3">
                <span className="text-sm text-[#222222] w-32 truncate">{topic}</span>
                <div className="flex-1 bg-[#EBEBEB] rounded-full h-2">
                  <div
                    className="bg-[#FF385C] rounded-full h-2 transition-all"
                    style={{ width: `${Math.min(100, (count / (topTopics[0][1] || 1)) * 100)}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-[#717171] w-6 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
        <h2 className="font-semibold text-[#222222] mb-4">All entries</h2>
        <LeetcodeTable
          entries={entries}
          currentUserId={currentUserId}
          profiles={profiles}
          filterUserId={filterUser}
          filterDifficulty={filterDifficulty}
          filterTopic={filterTopic}
          onFilterChange={(key, value) => {
            if (key === 'user') setFilterUser(value)
            if (key === 'difficulty') setFilterDifficulty(value)
            if (key === 'topic') setFilterTopic(value)
          }}
        />
      </div>
    </div>
  )
}
