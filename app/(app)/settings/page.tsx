'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfile, updatePassword } from '@/lib/actions/auth'
import { AVATAR_COLORS } from '@/lib/utils/avatar'
import { UserAvatar } from '@/components/common/user-avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { useEffect } from 'react'
import type { Database } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']

export default function SettingsPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [displayName, setDisplayName] = useState('')
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0])
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')
  const [profileLoading, setProfileLoading] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (data) {
        setProfile(data)
        setDisplayName(data.display_name)
        setAvatarColor(data.avatar_color)
      }
    })
  }, [])

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault()
    setProfileError('')
    setProfileSuccess('')
    setProfileLoading(true)
    const result = await updateProfile(displayName, avatarColor)
    if (result?.error) {
      setProfileError(result.error)
    } else {
      setProfileSuccess('Profile updated!')
      router.refresh()
    }
    setProfileLoading(false)
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }
    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters')
      return
    }

    setPasswordLoading(true)
    const result = await updatePassword(newPassword)
    if (result?.error) {
      setPasswordError(result.error)
    } else {
      setPasswordSuccess('Password changed successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    }
    setPasswordLoading(false)
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-6 h-6 border-2 border-[#FF385C] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#222222]">Settings</h1>
        <p className="text-[#717171] text-sm mt-1">Manage your profile and account</p>
      </div>

      {/* Profile */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
        <h2 className="font-semibold text-[#222222] mb-5">Profile</h2>
        <form onSubmit={handleSaveProfile} className="space-y-5">
          {/* Avatar preview */}
          <div className="flex items-center gap-4">
            <UserAvatar name={displayName || profile.display_name} color={avatarColor} size="lg" />
            <div>
              <p className="text-sm font-medium text-[#222222]">{displayName || profile.display_name}</p>
              <p className="text-xs text-[#717171]">{profile.role}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Display name</Label>
            <Input
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="Your name"
              className="rounded-xl"
              maxLength={50}
            />
          </div>

          <div className="space-y-2">
            <Label>Avatar color</Label>
            <div className="flex gap-3 flex-wrap">
              {AVATAR_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setAvatarColor(color)}
                  className={`w-9 h-9 rounded-full transition-all ${
                    avatarColor === color ? 'ring-2 ring-offset-2 ring-[#222222] scale-110' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={color}
                />
              ))}
            </div>
          </div>

          {profileError && <p className="text-sm text-red-600">{profileError}</p>}
          {profileSuccess && <p className="text-sm text-green-600">{profileSuccess}</p>}
          <Button type="submit" disabled={profileLoading} className="rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold">
            {profileLoading ? 'Saving…' : 'Save profile'}
          </Button>
        </form>
      </div>

      {/* Change password */}
      <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6 shadow-sm">
        <h2 className="font-semibold text-[#222222] mb-5">Change password</h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="space-y-1.5">
            <Label>New password</Label>
            <Input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Min 8 characters"
              className="rounded-xl"
              minLength={8}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Confirm new password</Label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
              className="rounded-xl"
            />
          </div>
          {passwordError && <p className="text-sm text-red-600">{passwordError}</p>}
          {passwordSuccess && <p className="text-sm text-green-600">{passwordSuccess}</p>}
          <Button type="submit" disabled={passwordLoading} className="rounded-xl bg-[#FF385C] hover:bg-[#E0314F] text-white font-semibold">
            {passwordLoading ? 'Updating…' : 'Update password'}
          </Button>
        </form>
      </div>
    </div>
  )
}
