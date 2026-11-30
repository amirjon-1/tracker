'use client'

import { useState, useOptimistic, useTransition } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { StatusPill, STATUS_CONFIG } from '@/components/common/status-pill'
import { UserAvatar } from '@/components/common/user-avatar'
import { formatDate, daysSince } from '@/lib/utils/date'
import { updateApplicationStatus } from '@/lib/actions/applications'
import { ApplicationForm } from './application-form'
import { deleteApplication } from '@/lib/actions/applications'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Database, ApplicationStatus } from '@/types/database'

type Application = Database['public']['Tables']['applications']['Row']
type Profile = Database['public']['Tables']['profiles']['Row']

const COLUMNS: ApplicationStatus[] = ['wishlist', 'applied', 'oa', 'phone', 'onsite', 'offer', 'rejected', 'withdrawn']

interface KanbanCardProps {
  app: Application & { profiles: Profile }
  currentUserId: string
  onEdit: (app: Application) => void
  onDelete: (id: string) => void
}

function KanbanCard({ app, currentUserId, onEdit, onDelete }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: app.id,
    disabled: app.user_id !== currentUserId,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const days = daysSince(app.applied_date)
  const deadlineDays = app.deadline ? Math.ceil((new Date(app.deadline).getTime() - Date.now()) / 86400000) : null
  const deadlineWarning = deadlineDays !== null && deadlineDays <= 7 && deadlineDays >= 0

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(app.user_id === currentUserId ? { ...attributes, ...listeners } : {})}
      className={`bg-white rounded-xl border border-[#EBEBEB] p-3 shadow-sm transition-shadow ${
        app.user_id === currentUserId ? 'cursor-grab active:cursor-grabbing hover:shadow-md' : 'cursor-default'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-sm text-[#222222] truncate">{app.company}</p>
          <p className="text-xs text-[#717171] truncate">{app.role}</p>
        </div>
        <UserAvatar name={app.profiles.display_name} color={app.profiles.avatar_color} size="sm" />
      </div>

      {app.location && (
        <p className="text-xs text-[#717171] mt-1">📍 {app.location}</p>
      )}

      <div className="flex items-center justify-between mt-2">
        <div className="text-xs text-[#717171]">
          {app.applied_date && days !== null && <span>{days}d ago</span>}
        </div>
        <div className="flex items-center gap-1">
          {app.referral && <span className="text-xs text-green-600" title="Referral">★</span>}
          {deadlineWarning && (
            <span className="text-xs text-amber-600" title={`Deadline in ${deadlineDays}d`}>⚠️</span>
          )}
        </div>
      </div>

      {app.user_id === currentUserId && (
        <div className="flex gap-2 mt-2 pt-2 border-t border-[#EBEBEB]">
          <button
            onPointerDown={e => e.stopPropagation()}
            onClick={e => { e.stopPropagation(); onEdit(app) }}
            className="text-xs text-[#717171] hover:text-[#222222]"
          >
            Edit
          </button>
          <button
            onPointerDown={e => e.stopPropagation()}
            onClick={e => { e.stopPropagation(); onDelete(app.id) }}
            className="text-xs text-red-500 hover:text-red-700"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  )
}

interface KanbanBoardProps {
  applications: (Application & { profiles: Profile })[]
  currentUserId: string
}

export function KanbanBoard({ applications, currentUserId }: KanbanBoardProps) {
  const [items, setItems] = useState(applications)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [editApp, setEditApp] = useState<Application | null>(null)
  const [isPending, startTransition] = useTransition()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  )

  const byStatus = (status: ApplicationStatus) => items.filter(a => a.status === status)
  const activeApp = items.find(a => a.id === activeId)

  function handleDragStart({ active }: DragStartEvent) {
    setActiveId(active.id as string)
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null)
    if (!over) return

    const app = items.find(a => a.id === active.id)
    if (!app || app.user_id !== currentUserId) return

    // Determine target status from column id or card's column
    let newStatus: ApplicationStatus | undefined
    if (COLUMNS.includes(over.id as ApplicationStatus)) {
      newStatus = over.id as ApplicationStatus
    } else {
      const overApp = items.find(a => a.id === over.id)
      newStatus = overApp?.status
    }

    if (!newStatus || newStatus === app.status) return

    setItems(prev =>
      prev.map(a => a.id === app.id ? { ...a, status: newStatus! } : a)
    )

    startTransition(async () => {
      await updateApplicationStatus(app.id, newStatus!)
    })
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this application?')) return
    setItems(prev => prev.filter(a => a.id !== id))
    await deleteApplication(id)
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-3 overflow-x-auto pb-4">
          {COLUMNS.map(status => {
            const cards = byStatus(status)
            return (
              <div
                key={status}
                id={status}
                className="flex-shrink-0 w-56 bg-gray-50 rounded-2xl p-3"
              >
                <div className="flex items-center justify-between mb-3">
                  <StatusPill status={status} />
                  <span className="text-xs font-medium text-[#717171]">{cards.length}</span>
                </div>
                <SortableContext items={cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-2 min-h-16">
                    {cards.map(app => (
                      <KanbanCard
                        key={app.id}
                        app={app}
                        currentUserId={currentUserId}
                        onEdit={setEditApp}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </SortableContext>
              </div>
            )
          })}
        </div>

        <DragOverlay>
          {activeApp && (
            <div className="bg-white rounded-xl border border-[#EBEBEB] p-3 shadow-lg w-56 opacity-90">
              <p className="font-semibold text-sm text-[#222222]">{activeApp.company}</p>
              <p className="text-xs text-[#717171]">{activeApp.role}</p>
            </div>
          )}
        </DragOverlay>
      </DndContext>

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
