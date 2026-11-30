'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { formatRelative } from '@/lib/utils/date'
import { UserAvatar } from '@/components/common/user-avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Database, UserRole } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']

interface UserRow extends Profile {
  email: string
  last_sign_in_at: string | null
  confirmed_at: string | null
}

interface Props {
  users: UserRow[]
  currentUserId: string
}

interface CreateUserForm {
  email: string
  password: string
  displayName: string
  role: UserRole
}

interface ResetPasswordForm {
  userId: string
  newPassword: string
}

export function AdminPageClient({ users, currentUserId }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [createOpen, setCreateOpen] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [resetTarget, setResetTarget] = useState<UserRow | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const [createForm, setCreateForm] = useState<CreateUserForm>({
    email: '',
    password: '',
    displayName: '',
    role: 'member',
  })

  const [resetForm, setResetForm] = useState<ResetPasswordForm>({
    userId: '',
    newPassword: '',
  })

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin/create-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: createForm.email,
          password: createForm.password,
          displayName: createForm.displayName,
          role: createForm.role,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to create user')
      } else {
        setSuccess(`User ${createForm.email} created successfully`)
        setCreateForm({ email: '', password: '', displayName: '', role: 'member' })
        setCreateOpen(false)
        startTransition(() => router.refresh())
      }
    } catch {
      setError('Network error')
    }
    setLoading(false)
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: resetForm.userId,
          newPassword: resetForm.newPassword,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to reset password')
      } else {
        setSuccess('Password reset successfully')
        setResetForm({ userId: '', newPassword: '' })
        setResetOpen(false)
      }
    } catch {
      setError('Network error')
    }
    setLoading(false)
  }

  async function handleDeleteUser(user: UserRow) {
    if (!confirm(`Delete ${user.display_name} (${user.email})? This is permanent and cannot be undone.`)) return
    setError('')
    setSuccess('')
    try {
      const res = await fetch('/api/admin/delete-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Failed to delete user')
      } else {
        setSuccess(`${user.display_name} deleted`)
        startTransition(() => router.refresh())
      }
    } catch {
      setError('Network error')
    }
  }

  function openResetDialog(user: UserRow) {
    setResetTarget(user)
    setResetForm({ userId: user.id, newPassword: '' })
    setResetOpen(true)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#222222]">Admin Panel</h1>
          <p className="text-[#717171] text-sm mt-1">{users.length} member{users.length !== 1 ? 's' : ''}</p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger render={<Button className="rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold px-5" />}>
            + Add member
          </DialogTrigger>
          <DialogContent className="max-w-md rounded-2xl">
            <DialogHeader>
              <DialogTitle>Add new member</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Display name *</Label>
                <Input
                  value={createForm.displayName}
                  onChange={e => setCreateForm(f => ({ ...f, displayName: e.target.value }))}
                  placeholder="Alex Johnson"
                  className="rounded-xl"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Email *</Label>
                <Input
                  type="email"
                  value={createForm.email}
                  onChange={e => setCreateForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="alex@example.com"
                  className="rounded-xl"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Temporary password *</Label>
                <Input
                  type="password"
                  value={createForm.password}
                  onChange={e => setCreateForm(f => ({ ...f, password: e.target.value }))}
                  placeholder="Min 8 characters"
                  className="rounded-xl"
                  minLength={8}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Select
                  value={createForm.role}
                  onValueChange={v => setCreateForm(f => ({ ...f, role: v as UserRole }))}
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="member">Member</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Button type="submit" disabled={loading} className="w-full rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold">
                {loading ? 'Creating…' : 'Create account'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {error && !createOpen && !resetOpen && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">{error}</div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-700">{success}</div>
      )}

      {/* Users table */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#EBEBEB]">
                <th className="text-left text-xs font-medium text-[#717171] px-6 py-4">Member</th>
                <th className="text-left text-xs font-medium text-[#717171] px-6 py-4">Email</th>
                <th className="text-left text-xs font-medium text-[#717171] px-6 py-4">Role</th>
                <th className="text-left text-xs font-medium text-[#717171] px-6 py-4">Last active</th>
                <th className="text-left text-xs font-medium text-[#717171] px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} className="border-b border-[#EBEBEB] last:border-0 hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <UserAvatar name={user.display_name} color={user.avatar_color} size="sm" />
                      <div>
                        <p className="text-sm font-medium text-[#222222]">
                          {user.display_name}
                          {user.id === currentUserId && <span className="ml-1 text-xs text-[#717171]">(you)</span>}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-[#717171]">{user.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      user.role === 'admin'
                        ? 'bg-[#FFF0F3] text-[#FF385C]'
                        : 'bg-gray-100 text-[#717171]'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-[#717171]">
                      {user.last_sign_in_at ? formatRelative(user.last_sign_in_at) : 'Never'}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => openResetDialog(user)}
                        className="text-xs text-[#717171] hover:text-[#222222]"
                      >
                        Reset password
                      </button>
                      {user.id !== currentUserId && (
                        <button
                          onClick={() => handleDeleteUser(user)}
                          className="text-xs text-red-500 hover:text-red-700"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reset password dialog */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>Reset password</DialogTitle>
          </DialogHeader>
          {resetTarget && (
            <div className="flex items-center gap-3 mb-2">
              <UserAvatar name={resetTarget.display_name} color={resetTarget.avatar_color} size="sm" />
              <div>
                <p className="text-sm font-medium text-[#222222]">{resetTarget.display_name}</p>
                <p className="text-xs text-[#717171]">{resetTarget.email}</p>
              </div>
            </div>
          )}
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-1.5">
              <Label>New password *</Label>
              <Input
                type="password"
                value={resetForm.newPassword}
                onChange={e => setResetForm(f => ({ ...f, newPassword: e.target.value }))}
                placeholder="Min 8 characters"
                className="rounded-xl"
                minLength={8}
                required
              />
            </div>
            {error && resetOpen && <p className="text-sm text-red-600">{error}</p>}
            <Button type="submit" disabled={loading} className="w-full rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold">
              {loading ? 'Resetting…' : 'Reset password'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
