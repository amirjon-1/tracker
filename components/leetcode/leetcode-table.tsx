'use client'

import { useState } from 'react'
import { formatDate } from '@/lib/utils/date'
import { deleteLeetcodeEntry } from '@/lib/actions/leetcode'
import { DifficultyBadge } from './difficulty-badge'
import { UserAvatar } from '@/components/common/user-avatar'
import { EmptyState } from '@/components/common/empty-state'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { LeetcodeForm } from './leetcode-form'
import { Button } from '@/components/ui/button'
import type { Database } from '@/types/database'
import { Badge } from '@/components/ui/badge'

type LeetcodeEntry = Database['public']['Tables']['leetcode_entries']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']

const OUTCOME_LABELS: Record<string, string> = {
  solved_clean: '✅ Clean',
  solved_with_hints: '💡 Hints',
  failed: '❌ Failed',
  revisit: '🔄 Revisit',
}

interface LeetcodeTableProps {
  entries: (LeetcodeEntry & { profiles: Profile })[]
  currentUserId: string
  profiles: Profile[]
  filterUserId: string
  filterDifficulty: string
  filterTopic: string
  onFilterChange: (key: string, value: string) => void
}

export function LeetcodeTable({
  entries,
  currentUserId,
  profiles,
  filterUserId,
  filterDifficulty,
  filterTopic,
  onFilterChange,
}: LeetcodeTableProps) {
  const [editEntry, setEditEntry] = useState<LeetcodeEntry | null>(null)

  const allTopics = [...new Set(entries.flatMap(e => e.topics))].sort()

  const filtered = entries.filter(e => {
    if (filterUserId && filterUserId !== 'all' && e.user_id !== filterUserId) return false
    if (filterDifficulty && e.difficulty !== filterDifficulty) return false
    if (filterTopic && !e.topics.includes(filterTopic)) return false
    return true
  })

  async function handleDelete(id: string) {
    if (!confirm('Delete this entry?')) return
    await deleteLeetcodeEntry(id)
  }

  if (filtered.length === 0) {
    return (
      <EmptyState
        icon="📝"
        title="No problems logged"
        description="Start grinding — log your first LeetCode problem above."
      />
    )
  }

  return (
    <>
      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <select
          value={filterUserId}
          onChange={e => onFilterChange('user', e.target.value)}
          className="px-3 py-1.5 rounded-full text-sm border border-[#EBEBEB] bg-white text-[#222222]"
        >
          <option value={currentUserId}>Me</option>
          <option value="all">Everyone</option>
          {profiles.filter(p => p.id !== currentUserId).map(p => (
            <option key={p.id} value={p.id}>{p.display_name}</option>
          ))}
        </select>
        <select
          value={filterDifficulty}
          onChange={e => onFilterChange('difficulty', e.target.value)}
          className="px-3 py-1.5 rounded-full text-sm border border-[#EBEBEB] bg-white text-[#222222]"
        >
          <option value="">All difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <select
          value={filterTopic}
          onChange={e => onFilterChange('topic', e.target.value)}
          className="px-3 py-1.5 rounded-full text-sm border border-[#EBEBEB] bg-white text-[#222222]"
        >
          <option value="">All topics</option>
          {allTopics.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EBEBEB]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#EBEBEB] bg-gray-50">
              <th className="text-left px-4 py-3 font-medium text-[#717171]">Problem</th>
              <th className="text-left px-4 py-3 font-medium text-[#717171]">Difficulty</th>
              <th className="text-left px-4 py-3 font-medium text-[#717171] hidden sm:table-cell">Topics</th>
              <th className="text-left px-4 py-3 font-medium text-[#717171] hidden md:table-cell">Outcome</th>
              <th className="text-left px-4 py-3 font-medium text-[#717171] hidden md:table-cell">Date</th>
              <th className="text-left px-4 py-3 font-medium text-[#717171]">By</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBEBEB]">
            {filtered.map(entry => (
              <tr key={entry.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-[#222222]">
                  {entry.problem_url ? (
                    <a href={entry.problem_url} target="_blank" rel="noopener noreferrer"
                       className="hover:text-[#FF385C] hover:underline">
                      {entry.problem_name}
                    </a>
                  ) : entry.problem_name}
                </td>
                <td className="px-4 py-3">
                  <DifficultyBadge difficulty={entry.difficulty} />
                </td>
                <td className="px-4 py-3 hidden sm:table-cell">
                  <div className="flex flex-wrap gap-1 max-w-xs">
                    {entry.topics.slice(0, 3).map(t => (
                      <Badge key={t} variant="secondary" className="text-xs rounded-full">{t}</Badge>
                    ))}
                    {entry.topics.length > 3 && (
                      <Badge variant="secondary" className="text-xs rounded-full">+{entry.topics.length - 3}</Badge>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell text-[#717171]">
                  {OUTCOME_LABELS[entry.outcome]}
                </td>
                <td className="px-4 py-3 hidden md:table-cell text-[#717171]">
                  {formatDate(entry.solved_date)}
                </td>
                <td className="px-4 py-3">
                  <UserAvatar
                    name={entry.profiles.display_name}
                    color={entry.profiles.avatar_color}
                    size="sm"
                  />
                </td>
                <td className="px-4 py-3">
                  {entry.user_id === currentUserId && (
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => setEditEntry(entry)}
                        className="text-xs text-[#717171] hover:text-[#222222]"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        className="text-xs text-red-500 hover:text-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={!!editEntry} onOpenChange={() => setEditEntry(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>Edit entry</DialogTitle>
          </DialogHeader>
          {editEntry && (
            <LeetcodeForm entry={editEntry} onSuccess={() => setEditEntry(null)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
