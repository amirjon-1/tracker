'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { createLeetcodeEntry, updateLeetcodeEntry } from '@/lib/actions/leetcode'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import type { Database } from '@/types/database'

type LeetcodeEntry = Database['public']['Tables']['leetcode_entries']['Row']

const TOPICS = [
  'Array', 'String', 'Hash Table', 'Dynamic Programming', 'Math',
  'Sorting', 'Greedy', 'DFS', 'BFS', 'Binary Search', 'Tree',
  'Graph', 'Two Pointers', 'Sliding Window', 'Stack', 'Queue',
  'Linked List', 'Heap', 'Trie', 'Backtracking', 'Recursion',
  'Bit Manipulation', 'Union Find', 'Monotonic Stack',
]

const schema = z.object({
  problem_name: z.string().min(1),
  problem_url: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  outcome: z.enum(['solved_clean', 'solved_with_hints', 'failed', 'revisit']),
  time_minutes: z.number().optional().nullable(),
  solved_date: z.string(),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface LeetcodeFormProps {
  entry?: LeetcodeEntry
  onSuccess?: () => void
}

export function LeetcodeForm({ entry, onSuccess }: LeetcodeFormProps) {
  const [selectedTopics, setSelectedTopics] = useState<string[]>(entry?.topics ?? [])
  const [topicSearch, setTopicSearch] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      problem_name: entry?.problem_name ?? '',
      problem_url: entry?.problem_url ?? '',
      difficulty: entry?.difficulty ?? 'medium',
      outcome: entry?.outcome ?? 'solved_clean',
      time_minutes: entry?.time_minutes ?? undefined,
      solved_date: entry?.solved_date ?? format(new Date(), 'yyyy-MM-dd'),
      notes: entry?.notes ?? '',
    },
  })

  function toggleTopic(topic: string) {
    setSelectedTopics(prev =>
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic]
    )
  }

  async function onSubmit(data: FormData) {
    setError('')
    setLoading(true)
    const payload = { ...data, topics: selectedTopics }
    const result = entry
      ? await updateLeetcodeEntry(entry.id, payload)
      : await createLeetcodeEntry(payload)

    if (result?.error) {
      setError(result.error)
    } else {
      onSuccess?.()
    }
    setLoading(false)
  }

  const filteredTopics = TOPICS.filter(t =>
    t.toLowerCase().includes(topicSearch.toLowerCase())
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 space-y-1.5">
          <Label>Problem name *</Label>
          <Input {...register('problem_name')} placeholder="Two Sum" className="rounded-xl" />
          {errors.problem_name && <p className="text-xs text-red-500">{errors.problem_name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label>Difficulty *</Label>
          <Select
            defaultValue={entry?.difficulty ?? 'medium'}
            onValueChange={v => setValue('difficulty', v as 'easy' | 'medium' | 'hard')}
          >
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Outcome *</Label>
          <Select
            defaultValue={entry?.outcome ?? 'solved_clean'}
            onValueChange={v => setValue('outcome', v as FormData['outcome'])}
          >
            <SelectTrigger className="rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="solved_clean">Solved clean</SelectItem>
              <SelectItem value="solved_with_hints">Solved w/ hints</SelectItem>
              <SelectItem value="failed">Failed</SelectItem>
              <SelectItem value="revisit">Revisit</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Date</Label>
          <Input type="date" {...register('solved_date')} className="rounded-xl" />
        </div>

        <div className="space-y-1.5">
          <Label>Time (minutes)</Label>
          <Input
            type="number"
            {...register('time_minutes', { valueAsNumber: true })}
            placeholder="30"
            className="rounded-xl"
          />
        </div>

        <div className="col-span-2 space-y-1.5">
          <Label>LeetCode URL</Label>
          <Input {...register('problem_url')} placeholder="https://leetcode.com/problems/..." className="rounded-xl" />
        </div>
      </div>

      {/* Topics */}
      <div className="space-y-2">
        <Label>Topics</Label>
        {selectedTopics.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {selectedTopics.map(t => (
              <Badge
                key={t}
                variant="secondary"
                className="cursor-pointer rounded-full"
                onClick={() => toggleTopic(t)}
              >
                {t} ×
              </Badge>
            ))}
          </div>
        )}
        <Input
          placeholder="Search topics…"
          value={topicSearch}
          onChange={e => setTopicSearch(e.target.value)}
          className="rounded-xl mb-2"
        />
        <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto">
          {filteredTopics.map(topic => (
            <button
              key={topic}
              type="button"
              onClick={() => toggleTopic(topic)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                selectedTopics.includes(topic)
                  ? 'bg-[#FF385C] text-white'
                  : 'bg-gray-100 text-[#717171] hover:bg-gray-200'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Notes</Label>
        <Textarea {...register('notes')} placeholder="Key insights, patterns…" className="rounded-xl" rows={3} />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold"
      >
        {loading ? 'Saving…' : entry ? 'Update entry' : 'Log problem'}
      </Button>
    </form>
  )
}
