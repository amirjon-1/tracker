'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { createPrepSession, deletePrepSession } from '@/lib/actions/prep'
import { formatDate, formatRelative } from '@/lib/utils/date'
import { UserAvatar } from '@/components/common/user-avatar'
import { EmptyState } from '@/components/common/empty-state'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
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
import type { Database, PrepType } from '@/types/database'

type PrepSession = Database['public']['Tables']['prep_sessions']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']

const TYPE_LABELS: Record<PrepType, string> = {
  mock_interview: '🎤 Mock Interview',
  behavioral: '💬 Behavioral',
  system_design: '🏗️ System Design',
  resume: '📄 Resume',
  networking: '🤝 Networking',
  other: '📌 Other',
}

const schema = z.object({
  type: z.enum(['mock_interview', 'behavioral', 'system_design', 'resume', 'networking', 'other']),
  title: z.string().min(1),
  duration_minutes: z.number().int().positive().optional().nullable(),
  session_date: z.string(),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  sessions: (PrepSession & { profiles: Profile })[]
  profiles: Profile[]
  currentUserId: string
}

export function PrepPageClient({ sessions, profiles, currentUserId }: Props) {
  const [open, setOpen] = useState(false)
  const [filterUser, setFilterUser] = useState(currentUserId)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      type: 'mock_interview',
      title: '',
      session_date: format(new Date(), 'yyyy-MM-dd'),
    },
  })

  async function onSubmit(data: FormData) {
    setError('')
    setLoading(true)
    const result = await createPrepSession(data)
    if (result?.error) {
      setError(result.error)
    } else {
      reset()
      setOpen(false)
    }
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this session?')) return
    await deletePrepSession(id)
  }

  const filtered = sessions.filter(s =>
    filterUser === 'all' || s.user_id === filterUser
  )

  const mySessions = sessions.filter(s => s.user_id === currentUserId)
  const typeCounts: Record<string, number> = {}
  mySessions.forEach(s => { typeCounts[s.type] = (typeCounts[s.type] ?? 0) + 1 })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#222222]">Prep Sessions</h1>
          <p className="text-[#717171] text-sm mt-1">{mySessions.length} sessions logged</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold px-5" />}>
            + Log session
          </DialogTrigger>
          <DialogContent className="max-w-lg rounded-2xl">
            <DialogHeader>
              <DialogTitle>Log prep session</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Type *</Label>
                <Select defaultValue="mock_interview" onValueChange={v => setValue('type', v as PrepType)}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TYPE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Title *</Label>
                <Input {...register('title')} placeholder="Mock interview with Jamie" className="rounded-xl" />
                {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Date</Label>
                  <Input type="date" {...register('session_date')} className="rounded-xl" />
                </div>
                <div className="space-y-1.5">
                  <Label>Duration (min)</Label>
                  <Input type="number" {...register('duration_minutes', { valueAsNumber: true })} placeholder="60" className="rounded-xl" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Notes</Label>
                <Textarea {...register('notes')} placeholder="What went well, what to improve…" className="rounded-xl" rows={3} />
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Button type="submit" disabled={loading} className="w-full rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold">
                {loading ? 'Saving…' : 'Log session'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {Object.entries(TYPE_LABELS).map(([type, label]) => (
          <div key={type} className="bg-white rounded-2xl border border-[#EBEBEB] p-4 shadow-sm text-center">
            <p className="text-2xl font-bold text-[#222222]">{typeCounts[type] ?? 0}</p>
            <p className="text-xs text-[#717171] mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        <select
          value={filterUser}
          onChange={e => setFilterUser(e.target.value)}
          className="px-3 py-1.5 rounded-full text-sm border border-[#EBEBEB] bg-white text-[#222222]"
        >
          <option value={currentUserId}>Me</option>
          <option value="all">Everyone</option>
          {profiles.filter(p => p.id !== currentUserId).map(p => (
            <option key={p.id} value={p.id}>{p.display_name}</option>
          ))}
        </select>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="🎯"
          title="No prep sessions yet"
          description="Log your first prep session to start tracking your progress."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(session => (
            <div key={session.id} className="bg-white rounded-2xl border border-[#EBEBEB] p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <UserAvatar
                    name={session.profiles.display_name}
                    color={session.profiles.avatar_color}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#222222]">{session.title}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="text-xs bg-gray-100 text-[#717171] px-2 py-0.5 rounded-full">
                        {TYPE_LABELS[session.type]}
                      </span>
                      <span className="text-xs text-[#717171]">{formatDate(session.session_date)}</span>
                      {session.duration_minutes && (
                        <span className="text-xs text-[#717171]">{session.duration_minutes} min</span>
                      )}
                    </div>
                    {session.notes && (
                      <p className="text-sm text-[#717171] mt-2">{session.notes}</p>
                    )}
                  </div>
                </div>
                {session.user_id === currentUserId && (
                  <button
                    onClick={() => handleDelete(session.id)}
                    className="text-xs text-red-500 hover:text-red-700 flex-shrink-0"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
