'use client'

import { useState, useMemo } from 'react'
import { ApplicationTable } from '@/components/applications/application-table'
import { KanbanBoard } from '@/components/applications/kanban-board'
import { ApplicationForm } from '@/components/applications/application-form'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Database, ApplicationStatus } from '@/types/database'

type Application = Database['public']['Tables']['applications']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']

interface Props {
  applications: (Application & { profiles: Profile })[]
  profiles: Profile[]
  currentUserId: string
}

export function ApplicationsPageClient({ applications, profiles, currentUserId }: Props) {
  const [view, setView] = useState<'board' | 'table'>('board')
  const [open, setOpen] = useState(false)
  const [filterUser, setFilterUser] = useState(currentUserId)
  const [filterStatus, setFilterStatus] = useState<string>('')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    return applications.filter(a => {
      if (filterUser !== 'all' && a.user_id !== filterUser) return false
      if (filterStatus && a.status !== filterStatus) return false
      if (search) {
        const q = search.toLowerCase()
        return a.company.toLowerCase().includes(q) || a.role.toLowerCase().includes(q)
      }
      return true
    })
  }, [applications, filterUser, filterStatus, search])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#222222]">Applications</h1>
          <p className="text-[#717171] text-sm mt-1">
            {applications.filter(a => a.user_id === currentUserId).length} total • {' '}
            {applications.filter(a => a.user_id === currentUserId && a.status === 'applied').length} applied
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button className="rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold px-5" />}>
            + Add application
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
            <DialogHeader>
              <DialogTitle>Add application</DialogTitle>
            </DialogHeader>
            <ApplicationForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* View toggle */}
        <div className="flex rounded-xl border border-[#EBEBEB] overflow-hidden">
          <button
            onClick={() => setView('board')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              view === 'board' ? 'bg-[#FF385C] text-white' : 'text-[#717171] hover:bg-gray-50'
            }`}
          >
            Board
          </button>
          <button
            onClick={() => setView('table')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              view === 'table' ? 'bg-[#FF385C] text-white' : 'text-[#717171] hover:bg-gray-50'
            }`}
          >
            Table
          </button>
        </div>

        <Input
          placeholder="Search companies…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="rounded-xl w-48"
        />

        <select
          value={filterUser}
          onChange={e => setFilterUser(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm border border-[#EBEBEB] bg-white text-[#222222]"
        >
          <option value={currentUserId}>Me</option>
          <option value="all">Everyone</option>
          {profiles.filter(p => p.id !== currentUserId).map(p => (
            <option key={p.id} value={p.id}>{p.display_name}</option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm border border-[#EBEBEB] bg-white text-[#222222]"
        >
          <option value="">All statuses</option>
          {['wishlist','applied','oa','phone','onsite','offer','rejected','withdrawn'].map(s => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
      </div>

      {view === 'board' ? (
        <KanbanBoard applications={filtered} currentUserId={currentUserId} />
      ) : (
        <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
          <ApplicationTable applications={filtered} currentUserId={currentUserId} />
        </div>
      )}
    </div>
  )
}
