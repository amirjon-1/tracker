'use client'

import { useState } from 'react'
import { formatDate, daysSince } from '@/lib/utils/date'
import { deleteApplication } from '@/lib/actions/applications'
import { StatusPill } from '@/components/common/status-pill'
import { UserAvatar } from '@/components/common/user-avatar'
import { EmptyState } from '@/components/common/empty-state'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ApplicationForm } from './application-form'
import type { Database } from '@/types/database'

type Application = Database['public']['Tables']['applications']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']

interface ApplicationTableProps {
  applications: (Application & { profiles: Profile })[]
  currentUserId: string
}

export function ApplicationTable({ applications, currentUserId }: ApplicationTableProps) {
  const [editApp, setEditApp] = useState<Application | null>(null)

  async function handleDelete(id: string) {
    if (!confirm('Delete this application?')) return
    await deleteApplication(id)
  }

  if (applications.length === 0) {
    return (
      <EmptyState
        icon="📋"
        title="No applications yet"
        description="Start tracking your applications to stay organized."
      />
    )
  }

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-[#EBEBEB]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#EBEBEB] bg-gray-50">
              <th className="text-left px-4 py-3 font-medium text-[#717171]">Company</th>
              <th className="text-left px-4 py-3 font-medium text-[#717171] hidden sm:table-cell">Role</th>
              <th className="text-left px-4 py-3 font-medium text-[#717171]">Status</th>
              <th className="text-left px-4 py-3 font-medium text-[#717171] hidden md:table-cell">Applied</th>
              <th className="text-left px-4 py-3 font-medium text-[#717171] hidden lg:table-cell">Deadline</th>
              <th className="text-left px-4 py-3 font-medium text-[#717171]">By</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBEBEB]">
            {applications.map(app => {
              const days = daysSince(app.applied_date)
              const deadlineDays = app.deadline ? daysSince(app.deadline) : null
              const deadlineWarning = deadlineDays !== null && deadlineDays > -7 && deadlineDays < 0

              return (
                <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#222222]">
                      {app.link ? (
                        <a href={app.link} target="_blank" rel="noopener noreferrer"
                           className="hover:text-[#FF385C] hover:underline">
                          {app.company}
                        </a>
                      ) : app.company}
                      {app.referral && <span className="ml-1 text-xs text-green-600" title="Referral">★</span>}
                    </div>
                    {app.location && <div className="text-xs text-[#717171]">{app.location}</div>}
                  </td>
                  <td className="px-4 py-3 text-[#717171] hidden sm:table-cell">{app.role}</td>
                  <td className="px-4 py-3">
                    <StatusPill status={app.status} />
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-[#717171]">
                    {app.applied_date ? (
                      <div>
                        <div>{formatDate(app.applied_date)}</div>
                        {days !== null && <div className="text-xs">{days}d ago</div>}
                      </div>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {app.deadline ? (
                      <span className={deadlineWarning ? 'text-amber-600 font-medium' : 'text-[#717171]'}>
                        {formatDate(app.deadline)}
                        {deadlineWarning && ' ⚠️'}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <UserAvatar
                      name={app.profiles.display_name}
                      color={app.profiles.avatar_color}
                      size="sm"
                    />
                  </td>
                  <td className="px-4 py-3">
                    {app.user_id === currentUserId && (
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setEditApp(app)}
                          className="text-xs text-[#717171] hover:text-[#222222]"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(app.id)}
                          className="text-xs text-red-500 hover:text-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Dialog open={!!editApp} onOpenChange={() => setEditApp(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle>Edit application</DialogTitle>
          </DialogHeader>
          {editApp && (
            <ApplicationForm application={editApp} onSuccess={() => setEditApp(null)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
