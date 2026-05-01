import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { changePassword, changeEmail } from '@/app/actions/settings'

const inputClass = 'w-full px-4 py-3 rounded-xl border border-black/10 bg-background text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors text-sm'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('id, full_name, side, open_to_opportunities')
    .eq('id', user.id)
    .single()

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <Link href="/feed" className="text-sm text-foreground/50 hover:text-primary transition-colors">← Back to feed</Link>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold mt-3">Settings</h1>
        </div>

        {/* Account */}
        <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6 space-y-6">
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold">Account</h2>

          <div>
            <p className="text-sm font-medium mb-1">Email address</p>
            <p className="text-sm text-foreground/60 mb-3">{user.email}</p>
            <form action={changeEmail} className="flex gap-2">
              <input name="email" type="email" placeholder="New email address" className={`${inputClass} flex-1`} />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors shrink-0">
                Update
              </button>
            </form>
          </div>

          <div className="border-t border-black/5 pt-6">
            <p className="text-sm font-medium mb-3">Change password</p>
            <form action={changePassword} className="space-y-3">
              <input name="password" type="password" placeholder="New password (min. 6 characters)" className={inputClass} />
              <input name="confirm" type="password" placeholder="Confirm new password" className={inputClass} />
              <button type="submit" className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
                Change Password
              </button>
            </form>
          </div>
        </section>

        {/* Opportunity Preferences */}
        <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6 space-y-5">
          <div>
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold">Opportunity Preferences</h2>
            <p className="text-xs text-foreground/50 mt-1">Control your visibility to opportunity givers.</p>
          </div>

          <div className="flex items-center justify-between py-3 border-t border-black/5">
            <div>
              <p className="text-sm font-medium">Open to Opportunities</p>
              <p className="text-xs text-foreground/50 mt-0.5">Show a green banner on your profile indicating you&apos;re actively looking.</p>
            </div>
            <Link
              href="/profile/edit"
              className="px-4 py-2 rounded-xl border border-black/10 text-sm font-semibold hover:bg-black/5 transition-colors"
            >
              Edit in Profile
            </Link>
          </div>

          <div className="flex items-center justify-between py-3 border-t border-black/5">
            <div>
              <p className="text-sm font-medium">AI Matching</p>
              <p className="text-xs text-foreground/50 mt-0.5">Let our AI match you with relevant {profile?.side === 'seeker' ? 'givers' : 'seekers'}.</p>
            </div>
            <Link
              href="/matches"
              className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors"
            >
              View Matches
            </Link>
          </div>
        </section>

        {/* Notification Preferences */}
        <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mb-1">Notifications</h2>
          <p className="text-xs text-foreground/50 mb-5">Choose what you want to be notified about.</p>
          <div className="space-y-4">
            {[
              { label: 'New AI match found', desc: 'When we find a strong match for your profile' },
              { label: 'Connection requests', desc: 'When someone wants to connect with you' },
              { label: 'New followers', desc: 'When someone follows your profile' },
              { label: 'Post reactions & comments', desc: 'When someone reacts or comments on your posts' },
              { label: 'New messages', desc: 'When you receive a direct message' },
              { label: 'New matching opportunities', desc: 'When a new opportunity matching your profile is posted' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2.5 border-b border-black/5 last:border-0">
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-foreground/50">{item.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0 ml-4">
                  <input type="checkbox" defaultChecked className="sr-only peer" />
                  <div className="w-9 h-5 bg-black/15 rounded-full peer peer-checked:bg-primary peer-focus:ring-2 peer-focus:ring-primary/20 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
                </label>
              </div>
            ))}
          </div>
        </section>

        {/* Privacy */}
        <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mb-1">Privacy</h2>
          <p className="text-xs text-foreground/50 mb-5">Control who can see and interact with you.</p>
          <div className="space-y-4">
            {[
              { label: 'Profile visibility', options: ['Public', 'Connections only', 'Private'], default: 'Public' },
              { label: 'Who can message you', options: ['Everyone', 'Connections only'], default: 'Everyone' },
              { label: 'Who can send connection requests', options: ['Everyone', 'People you may know'], default: 'Everyone' },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-2.5 border-b border-black/5 last:border-0">
                <p className="text-sm font-medium">{item.label}</p>
                <select defaultValue={item.default} className="text-sm border border-black/10 rounded-lg px-3 py-1.5 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20">
                  {item.options.map((opt) => (
                    <option key={opt}>{opt}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </section>

        {/* Appearance */}
        <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mb-5">Appearance</h2>
          <div className="grid grid-cols-3 gap-3">
            {['Light', 'Dark', 'System'].map((mode) => (
              <label key={mode} className="cursor-pointer">
                <input type="radio" name="theme" value={mode.toLowerCase()} defaultChecked={mode === 'Light'} className="peer sr-only" />
                <div className="p-3 rounded-xl border-2 border-black/10 text-center text-sm font-medium transition-all peer-checked:border-primary peer-checked:bg-primary/5">
                  {mode === 'Light' ? '☀️' : mode === 'Dark' ? '🌙' : '💻'} {mode}
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* Security */}
        <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mb-1">Security</h2>
          <p className="text-xs text-foreground/50 mb-5">Manage your account security.</p>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2.5 border-b border-black/5">
              <div>
                <p className="text-sm font-medium">Two-factor authentication</p>
                <p className="text-xs text-foreground/50">Add an extra layer of security to your account</p>
              </div>
              <button className="px-4 py-2 rounded-xl border border-black/10 text-sm font-semibold hover:bg-black/5 transition-colors">
                Enable 2FA
              </button>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <div>
                <p className="text-sm font-medium">Active sessions</p>
                <p className="text-xs text-foreground/50">View and manage all devices logged into your account</p>
              </div>
              <button className="px-4 py-2 rounded-xl border border-black/10 text-sm font-semibold hover:bg-black/5 transition-colors">
                Manage
              </button>
            </div>
          </div>
        </section>

        {/* Danger zone */}
        <section className="bg-white rounded-2xl border border-red-100 shadow-sm p-6">
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold text-red-700 mb-1">Danger Zone</h2>
          <p className="text-xs text-foreground/50 mb-5">Irreversible actions. Proceed with care.</p>
          <button className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-colors">
            Delete account
          </button>
        </section>
      </div>
    </main>
  )
}
