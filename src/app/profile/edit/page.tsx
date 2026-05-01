import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { updateBaseProfile, upsertBusinessProfile, upsertTalentProfile, upsertGiverProfile } from '@/app/actions/profile'
import { createOffering, deleteOffering } from '@/app/actions/offerings'
import { createExperience, deleteExperience } from '@/app/actions/experiences'
import Link from 'next/link'
import { CURRENCIES } from '@/lib/currency'

const inputClass =
  'w-full px-4 py-3 rounded-xl border border-black/10 bg-background text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors text-sm'

const SECTORS = ['Fintech', 'Agritech', 'Healthtech', 'Edtech', 'E-commerce', 'Logistics', 'Clean Energy', 'SaaS', 'Media', 'Other']
const STAGES = [{ value: 'idea', label: 'Idea' }, { value: 'mvp', label: 'MVP' }, { value: 'early_revenue', label: 'Early Revenue' }, { value: 'growth', label: 'Growth' }]
const SEEKING = ['Investment', 'Employment', 'Visa Sponsorship', 'Scholarship', 'Mentorship', 'Partnership']
const COUNTRIES = ['United Kingdom', 'Canada', 'Germany', 'United States', 'Netherlands', 'Australia', 'UAE', 'France', 'Ireland', 'Other']

const OFFERING_CATEGORIES = [
  { value: 'skill', label: 'Skill' },
  { value: 'service', label: 'Service' },
  { value: 'product', label: 'Product' },
  { value: 'investment', label: 'Investment' },
  { value: 'visa', label: 'Visa' },
  { value: 'scholarship', label: 'Scholarship' },
  { value: 'opportunity', label: 'Opportunity' },
  { value: 'other', label: 'Other' },
]

const CATEGORY_COLORS: Record<string, string> = {
  skill: 'bg-blue-50 text-blue-700',
  service: 'bg-purple-50 text-purple-700',
  product: 'bg-orange-50 text-orange-700',
  investment: 'bg-green-50 text-green-700',
  visa: 'bg-indigo-50 text-indigo-700',
  scholarship: 'bg-yellow-50 text-yellow-700',
  opportunity: 'bg-accent/10 text-accent',
  other: 'bg-gray-50 text-gray-700',
}

const EXPERIENCE_TYPES = [
  { value: 'work', label: 'Work Experience', icon: '💼' },
  { value: 'education', label: 'Education', icon: '🎓' },
  { value: 'certification', label: 'Certification', icon: '📜' },
  { value: 'achievement', label: 'Achievement', icon: '🏆' },
  { value: 'investment_made', label: 'Investment Made', icon: '💰' },
  { value: 'company_founded', label: 'Company Founded', icon: '🚀' },
]

export default async function EditProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()
  const [{ data: profile }, { data: business }, { data: talent }, { data: giver }, { data: offerings }, { data: experiences }] = await Promise.all([
    admin.from('profiles').select('*').eq('id', user.id).single(),
    admin.from('business_profiles').select('*').eq('owner_id', user.id).single(),
    admin.from('talent_profiles').select('*').eq('owner_id', user.id).single(),
    admin.from('giver_profiles').select('*').eq('giver_id', user.id).single(),
    admin.from('offerings').select('*').eq('owner_id', user.id).order('display_order'),
    admin.from('experiences').select('*').eq('owner_id', user.id).order('display_order'),
  ])

  const side = profile?.side

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <Link href={`/profile/${user.id}`} className="text-sm text-foreground/50 hover:text-primary transition-colors">
            ← View profile
          </Link>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold mt-3">Edit profile</h1>
        </div>

        {/* Base profile */}
        <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mb-5">Profile</h2>
          <form action={updateBaseProfile} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-1.5">Full name</label>
                <input name="full_name" type="text" defaultValue={profile?.full_name ?? ''} placeholder="Your full name" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Location</label>
                <input name="location" type="text" defaultValue={profile?.location ?? ''} placeholder="City, Country" className={inputClass} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Headline</label>
              <input name="headline" type="text" defaultValue={profile?.headline ?? ''} placeholder="e.g. Fintech Founder | Building the next unicorn" className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Bio</label>
              <textarea name="bio" rows={4} defaultValue={profile?.bio ?? ''} placeholder="Tell the community about yourself..." className={`${inputClass} resize-none`} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-1.5">Avatar URL</label>
                <input name="avatar_url" type="url" defaultValue={profile?.avatar_url ?? ''} placeholder="https://example.com/photo.jpg" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Cover photo URL</label>
                <input name="cover_photo_url" type="url" defaultValue={profile?.cover_photo_url ?? ''} placeholder="https://example.com/cover.jpg" className={inputClass} />
              </div>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <input
                type="checkbox"
                id="open_to_opportunities"
                name="open_to_opportunities"
                defaultChecked={profile?.open_to_opportunities ?? false}
                className="w-4 h-4 rounded border-black/20 text-primary focus:ring-primary/20"
              />
              <label htmlFor="open_to_opportunities" className="text-sm font-medium cursor-pointer">
                Open to Opportunities
                <span className="ml-1.5 text-xs text-foreground/50 font-normal">— shows a green banner on your profile</span>
              </label>
            </div>
            <button type="submit" className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
              Save profile
            </button>
          </form>
        </section>

        {/* Business profile */}
        {side === 'seeker' && (
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mb-1">Business / Startup</h2>
            <p className="text-xs text-foreground/50 mb-5">Add your startup or business details to be matched with investors.</p>
            <form action={upsertBusinessProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[{ value: 'startup', label: 'Startup' }, { value: 'small_business', label: 'Business' }, { value: 'social_enterprise', label: 'Social Enterprise' }].map((t) => (
                    <label key={t.value} className="cursor-pointer">
                      <input type="radio" name="profile_type" value={t.value} defaultChecked={business?.profile_type === t.value} className="peer sr-only" />
                      <div className="p-2.5 rounded-xl border-2 border-black/10 text-center text-xs font-medium transition-all peer-checked:border-primary peer-checked:bg-primary/5">{t.label}</div>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Name <span className="text-red-500">*</span></label>
                <input name="name" type="text" required defaultValue={business?.name ?? ''} placeholder="e.g. Acme Corp" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Tagline</label>
                <input name="tagline" type="text" defaultValue={business?.tagline ?? ''} placeholder="One sentence that captures what you do" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Sector</label>
                <select name="sector" defaultValue={business?.sector ?? ''} className={`${inputClass} appearance-none`}>
                  <option value="">Select sector</option>
                  {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Stage</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {STAGES.map(({ value, label }) => (
                    <label key={value} className="cursor-pointer">
                      <input type="radio" name="stage" value={value} defaultChecked={business?.stage === value} className="peer sr-only" />
                      <div className="p-2.5 rounded-xl border-2 border-black/10 text-center text-xs font-semibold transition-all peer-checked:border-primary peer-checked:bg-primary/5">{label}</div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Funding target</label>
                  <input name="funding_target" type="number" min="0" defaultValue={business?.funding_target ?? ''} placeholder="e.g. 500000" className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Website</label>
                  <input name="website" type="url" defaultValue={business?.website ?? ''} placeholder="https://yourstartup.com" className={inputClass} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Description</label>
                <textarea name="description" rows={3} defaultValue={business?.description ?? ''} placeholder="Describe the problem you solve..." className={`${inputClass} resize-none`} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">AI Investor Pitch</label>
                <textarea name="ai_pitch" rows={5} defaultValue={business?.ai_pitch ?? ''} placeholder="Your investor pitch..." className={`${inputClass} resize-none`} />
              </div>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
                Save business profile
              </button>
            </form>
          </section>
        )}

        {/* Talent profile */}
        {side === 'seeker' && (
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mb-1">Skills & Background</h2>
            <p className="text-xs text-foreground/50 mb-5">Helps match you with employers, visa sponsors, and scholarship bodies.</p>
            <form action={upsertTalentProfile} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Degree / Qualification</label>
                  <input name="degree" type="text" defaultValue={talent?.degree ?? ''} placeholder="e.g. BSc Computer Science" className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Institution</label>
                  <input name="institution" type="text" defaultValue={talent?.institution ?? ''} placeholder="e.g. University of Oxford" className={inputClass} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Summary</label>
                <textarea name="summary" rows={3} defaultValue={talent?.summary ?? ''} placeholder="Your professional summary..." className={`${inputClass} resize-none`} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">What are you seeking?</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SEEKING.map((s) => (
                    <label key={s} className="cursor-pointer">
                      <input type="checkbox" name="seeking" value={s} defaultChecked={talent?.seeking?.includes(s)} className="peer sr-only" />
                      <div className="px-3 py-2 rounded-xl border-2 border-black/10 text-center text-xs font-medium transition-all peer-checked:border-primary peer-checked:bg-primary/5">{s}</div>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Preferred countries</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {COUNTRIES.map((c) => (
                    <label key={c} className="cursor-pointer">
                      <input type="checkbox" name="preferred_countries" value={c} defaultChecked={talent?.preferred_countries?.includes(c)} className="peer sr-only" />
                      <div className="px-3 py-2 rounded-xl border-2 border-black/10 text-center text-xs font-medium transition-all peer-checked:border-primary peer-checked:bg-primary/5">{c}</div>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Portfolio / Website URL</label>
                <input name="portfolio_url" type="url" defaultValue={talent?.portfolio_url ?? ''} placeholder="https://yourportfolio.com" className={inputClass} />
              </div>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
                Save background
              </button>
            </form>
          </section>
        )}

        {/* Giver profile */}
        {side === 'giver' && (
          <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
            <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mb-1">Organisation</h2>
            <p className="text-xs text-foreground/50 mb-5">This helps seekers understand who you are and what you offer.</p>
            <form action={upsertGiverProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Organisation name</label>
                <input name="organisation_name" type="text" defaultValue={giver?.organisation_name ?? ''} placeholder="e.g. Acme Ventures, Global Capital" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Description</label>
                <textarea name="description" rows={3} defaultValue={giver?.description ?? ''} placeholder="What does your organisation do?" className={`${inputClass} resize-none`} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Website</label>
                <input name="website" type="url" defaultValue={giver?.website ?? ''} placeholder="https://yourorg.com" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Sectors of interest</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SECTORS.map((s) => (
                    <label key={s} className="cursor-pointer">
                      <input type="checkbox" name="investment_sectors" value={s} defaultChecked={giver?.investment_sectors?.includes(s)} className="peer sr-only" />
                      <div className="px-3 py-2 rounded-xl border-2 border-black/10 text-center text-xs font-medium transition-all peer-checked:border-primary peer-checked:bg-primary/5">{s}</div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Currency</label>
                  <select name="ticket_currency" className={`${inputClass} appearance-none`}>
                    {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Min ticket</label>
                  <input name="min_ticket_size" type="number" min="0" defaultValue={giver?.min_ticket_size ?? ''} placeholder="e.g. 50000" className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Max ticket</label>
                  <input name="max_ticket_size" type="number" min="0" defaultValue={giver?.max_ticket_size ?? ''} placeholder="e.g. 1000000" className={inputClass} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Investment thesis / What you offer</label>
                <textarea name="investment_thesis" rows={3} defaultValue={giver?.investment_thesis ?? ''} placeholder="Describe what you look for or what you offer..." className={`${inputClass} resize-none`} />
              </div>
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
                Save organisation
              </button>
            </form>
          </section>
        )}

        {/* Skills & Offerings */}
        <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mb-1">Skills & Offerings</h2>
          <p className="text-xs text-foreground/50 mb-5">Showcase what you bring to the table — skills, services, products, or opportunities.</p>

          {/* Existing offerings */}
          {offerings && offerings.length > 0 && (
            <div className="space-y-2 mb-6">
              {offerings.map((o) => {
                const deleteAction = deleteOffering.bind(null, o.id)
                return (
                  <div key={o.id} className="flex items-start gap-3 p-3.5 rounded-xl border border-black/8 bg-background">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[o.category] ?? 'bg-gray-50 text-gray-700'}`}>
                          {o.category}
                        </span>
                        {o.proficiency && (
                          <span className="text-[10px] text-foreground/40 font-medium capitalize">{o.proficiency}</span>
                        )}
                      </div>
                      <p className="font-semibold text-sm mt-1">{o.title}</p>
                      {o.description && <p className="text-xs text-foreground/55 mt-0.5">{o.description}</p>}
                      {o.amount && <p className="text-xs text-accent font-medium mt-0.5">{o.amount}</p>}
                    </div>
                    <form action={deleteAction}>
                      <button type="submit" className="text-foreground/30 hover:text-red-500 transition-colors text-xs shrink-0 mt-0.5" title="Remove">
                        ✕
                      </button>
                    </form>
                  </div>
                )
              })}
            </div>
          )}

          {/* Add offering form */}
          <details className="group">
            <summary className="cursor-pointer text-sm font-semibold text-primary hover:text-primary/80 transition-colors list-none flex items-center gap-1.5">
              <span className="text-lg leading-none group-open:rotate-45 transition-transform inline-block">+</span>
              Add offering
            </summary>
            <form action={createOffering} className="mt-4 space-y-3 border-t border-black/5 pt-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Title <span className="text-red-500">*</span></label>
                  <input name="title" type="text" required placeholder="e.g. Python Development" className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Category</label>
                  <select name="category" className={`${inputClass} appearance-none`}>
                    {OFFERING_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <input name="description" type="text" placeholder="Brief description (optional)" className={inputClass} />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Proficiency</label>
                  <select name="proficiency" className={`${inputClass} appearance-none`}>
                    <option value="">— none —</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Amount / Range</label>
                  <input name="amount" type="text" placeholder="e.g. $5k–$50k" className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">External link</label>
                  <input name="external_link" type="url" placeholder="https://..." className={inputClass} />
                </div>
              </div>
              <button type="submit" className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
                Add offering
              </button>
            </form>
          </details>
        </section>

        {/* Experience & Track Record */}
        <section className="bg-white rounded-2xl border border-black/5 shadow-sm p-6">
          <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold mb-1">Experience & Track Record</h2>
          <p className="text-xs text-foreground/50 mb-5">Add work history, education, certifications, and achievements.</p>

          {/* Existing experiences */}
          {experiences && experiences.length > 0 && (
            <div className="space-y-2 mb-6">
              {experiences.map((e) => {
                const typeInfo = EXPERIENCE_TYPES.find((t) => t.value === e.entry_type)
                const deleteAction = deleteExperience.bind(null, e.id)
                const dateRange = [
                  e.start_date ? new Date(e.start_date).toLocaleDateString('en', { month: 'short', year: 'numeric' }) : null,
                  e.is_current ? 'Present' : e.end_date ? new Date(e.end_date).toLocaleDateString('en', { month: 'short', year: 'numeric' }) : null,
                ].filter(Boolean).join(' – ')

                return (
                  <div key={e.id} className="flex items-start gap-3 p-3.5 rounded-xl border border-black/8 bg-background">
                    <span className="text-xl shrink-0 mt-0.5">{typeInfo?.icon ?? '📋'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{e.title}</p>
                      {e.organisation && <p className="text-xs text-foreground/60">{e.organisation}</p>}
                      {dateRange && <p className="text-xs text-foreground/40 mt-0.5">{dateRange}</p>}
                      {e.description && <p className="text-xs text-foreground/55 mt-1 leading-relaxed">{e.description}</p>}
                    </div>
                    <form action={deleteAction}>
                      <button type="submit" className="text-foreground/30 hover:text-red-500 transition-colors text-xs shrink-0 mt-0.5" title="Remove">
                        ✕
                      </button>
                    </form>
                  </div>
                )
              })}
            </div>
          )}

          {/* Add experience form */}
          <details className="group">
            <summary className="cursor-pointer text-sm font-semibold text-primary hover:text-primary/80 transition-colors list-none flex items-center gap-1.5">
              <span className="text-lg leading-none group-open:rotate-45 transition-transform inline-block">+</span>
              Add entry
            </summary>
            <form action={createExperience} className="mt-4 space-y-3 border-t border-black/5 pt-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Type</label>
                  <select name="entry_type" className={`${inputClass} appearance-none`}>
                    {EXPERIENCE_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.icon} {t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Title <span className="text-red-500">*</span></label>
                  <input name="title" type="text" required placeholder="e.g. Senior Software Engineer" className={inputClass} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Organisation / Institution</label>
                <input name="organisation" type="text" placeholder="e.g. Google, MIT" className={inputClass} />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Start date</label>
                  <input name="start_date" type="month" className={inputClass} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">End date</label>
                  <input name="end_date" type="month" className={inputClass} />
                  <label className="flex items-center gap-1.5 mt-1.5 cursor-pointer">
                    <input type="checkbox" name="is_current" className="rounded border-black/20" />
                    <span className="text-xs text-foreground/60">Currently here</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description</label>
                <textarea name="description" rows={2} placeholder="Brief description..." className={`${inputClass} resize-none`} />
              </div>
              <button type="submit" className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors">
                Add entry
              </button>
            </form>
          </details>
        </section>
      </div>
    </main>
  )
}
