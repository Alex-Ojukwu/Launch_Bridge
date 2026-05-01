import Link from 'next/link'
import { logout } from '@/app/actions/auth'
import type { Profile } from '@/types'
import NavLinks from './NavLinks'
import Avatar from './Avatar'
import { createAdminClient } from '@/lib/supabase/admin'

interface Props {
  profile: Profile | null
}

export default async function NavBar({ profile }: Props) {
  let notifCount = 0
  if (profile) {
    const admin = createAdminClient()
    const { count } = await admin
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.id)
      .eq('is_read', false)
    notifCount = count ?? 0
  }

  return (
    <>
      {/* Desktop top nav */}
      <header className="fixed top-0 inset-x-0 z-50 bg-white border-b border-black/8 hidden md:block">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center gap-6">
          <Link
            href="/feed"
            className="font-[family-name:var(--font-playfair)] text-lg font-bold text-primary shrink-0"
          >
            LaunchBridge
          </Link>

          <form action="/search" className="flex-1 max-w-xs">
            <input
              name="q"
              type="search"
              placeholder="Search people, opportunities..."
              className="w-full px-4 py-2 rounded-full border border-black/10 bg-background text-sm text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </form>

          <NavLinks notifCount={notifCount} />

          <div className="relative ml-auto shrink-0">
            <details className="group">
              <summary className="cursor-pointer list-none flex items-center gap-2 select-none">
                <Avatar src={profile?.avatar_url} name={profile?.full_name} size="sm" />
                <svg className="w-3 h-3 text-foreground/50 group-open:rotate-180 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </summary>
              <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl border border-black/8 shadow-lg py-1 z-50">
                {profile && (
                  <Link
                    href={`/profile/${profile.id}`}
                    className="flex items-center gap-2.5 px-4 py-2.5 hover:bg-background transition-colors"
                  >
                    <Avatar src={profile.avatar_url} name={profile.full_name} size="xs" />
                    <div className="min-w-0">
                      <p className="font-semibold truncate text-xs">{profile.full_name}</p>
                      <p className="text-foreground/40 text-[10px] truncate">{profile.headline ?? 'View profile'}</p>
                    </div>
                  </Link>
                )}
                <Link
                  href="/profile/me"
                  className="block px-4 py-2 text-sm text-foreground/80 hover:bg-background transition-colors font-semibold"
                >
                  View my profile
                </Link>
                <div className="border-t border-black/5 my-1" />
                <Link href="/matches" className="block px-4 py-2 text-sm text-foreground/70 hover:bg-background transition-colors">
                  My Matches
                </Link>
                <Link href="/saved" className="block px-4 py-2 text-sm text-foreground/70 hover:bg-background transition-colors">
                  Saved Opportunities
                </Link>
                {profile?.side === 'giver' && (
                  <Link href="/opportunities/manage" className="block px-4 py-2 text-sm text-foreground/70 hover:bg-background transition-colors">
                    Manage Postings
                  </Link>
                )}
                <Link href="/settings" className="block px-4 py-2 text-sm text-foreground/70 hover:bg-background transition-colors">
                  Settings
                </Link>
                <div className="border-t border-black/5 my-1" />
                <form action={logout}>
                  <button type="submit" className="w-full text-left px-4 py-2 text-sm text-foreground/70 hover:bg-background transition-colors">
                    Sign out
                  </button>
                </form>
              </div>
            </details>
          </div>
        </div>
      </header>

      {/* Mobile top bar */}
      <header className="fixed top-0 inset-x-0 z-50 bg-white border-b border-black/8 md:hidden">
        <div className="px-4 h-12 flex items-center justify-between">
          <Link href="/feed" className="font-[family-name:var(--font-playfair)] text-base font-bold text-primary">
            LaunchBridge
          </Link>
          <Link href={profile ? `/profile/${profile.id}` : '/login'}>
            <Avatar src={profile?.avatar_url} name={profile?.full_name} size="sm" />
          </Link>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <NavLinks mobile notifCount={notifCount} />
    </>
  )
}
