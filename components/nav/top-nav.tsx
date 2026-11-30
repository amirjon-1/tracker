'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { UserAvatar } from '@/components/common/user-avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { logout } from '@/lib/actions/auth'
import type { Database } from '@/types/database'

type Profile = Database['public']['Tables']['profiles']['Row']

const NAV_LINKS = [
  { href: '/', label: 'Dashboard' },
  { href: '/applications', label: 'Applications' },
  { href: '/leetcode', label: 'LeetCode' },
  { href: '/prep', label: 'Prep' },
  { href: '/goals', label: 'Goals' },
]

interface TopNavProps {
  profile: Profile
}

export function TopNav({ profile }: TopNavProps) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await logout()
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[#EBEBEB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-lg text-[#222222]">
            <span className="text-[#FF385C]">●</span>
            PrepSquad
          </Link>

          {/* Center nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, label }) => {
              const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'px-4 py-2 rounded-full text-sm font-medium transition-colors',
                    active
                      ? 'bg-[#FF385C] text-white'
                      : 'text-[#717171] hover:text-[#222222] hover:bg-gray-100'
                  )}
                >
                  {label}
                </Link>
              )
            })}
            {profile.role === 'admin' && (
              <Link
                href="/admin"
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium transition-colors',
                  pathname.startsWith('/admin')
                    ? 'bg-[#FF385C] text-white'
                    : 'text-[#717171] hover:text-[#222222] hover:bg-gray-100'
                )}
              >
                Admin
              </Link>
            )}
          </nav>

          {/* Avatar menu */}
          <DropdownMenu>
            <DropdownMenuTrigger render={<button className="focus:outline-none focus:ring-2 focus:ring-[#FF385C] rounded-full" />}>
              <UserAvatar
                name={profile.display_name}
                color={profile.avatar_color}
                size="md"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <div className="px-3 py-2">
                <p className="text-sm font-medium text-[#222222]">{profile.display_name}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem render={<Link href={`/people/${profile.id}`} />}>
                My Profile
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/settings" />}>
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600 cursor-pointer"
                onClick={handleLogout}
              >
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Mobile nav */}
        <nav className="flex md:hidden items-center gap-1 pb-2 overflow-x-auto">
          {NAV_LINKS.map(({ href, label }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors',
                  active
                    ? 'bg-[#FF385C] text-white'
                    : 'text-[#717171] hover:text-[#222222] hover:bg-gray-100'
                )}
              >
                {label}
              </Link>
            )
          })}
          {profile.role === 'admin' && (
            <Link
              href="/admin"
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors',
                pathname.startsWith('/admin')
                  ? 'bg-[#FF385C] text-white'
                  : 'text-[#717171] hover:text-[#222222] hover:bg-gray-100'
              )}
            >
              Admin
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
