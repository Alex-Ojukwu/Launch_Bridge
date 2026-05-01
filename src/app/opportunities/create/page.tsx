import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { createOpportunity } from '@/app/actions/opportunities'
import Link from 'next/link'
import { CURRENCIES } from '@/lib/currency'

const inputClass = 'w-full px-4 py-3 rounded-xl border border-black/10 bg-background text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors text-sm'

const CATEGORIES = [
  { value: 'investment', label: 'Investment Opportunity' },
  { value: 'job', label: 'Job / Work Abroad' },
  { value: 'visa', label: 'Visa Sponsorship' },
  { value: 'accelerator', label: 'Accelerator Programme' },
  { value: 'scholarship', label: 'Scholarship / Fellowship' },
  { value: 'scouting', label: 'Talent Scouting' },
  { value: 'recruitment', label: 'Recruitment Listing' },
  { value: 'investment_product', label: 'Investment Product' },
]

export default async function CreateOpportunityPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('side').eq('id', user.id).single()
  if (profile?.side !== 'giver') redirect('/opportunities')

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <Link href="/opportunities" className="text-sm text-foreground/50 hover:text-primary transition-colors">
            ← Opportunities
          </Link>
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold mt-3">Post an opportunity</h1>
        </div>
        <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-8">
          <form action={createOpportunity} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5">Category <span className="text-red-500">*</span></label>
              <select name="category" required className={`${inputClass} appearance-none`}>
                <option value="">Select category</option>
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Title <span className="text-red-500">*</span></label>
              <input name="title" type="text" required placeholder="e.g. Seed Investment for Fintech Startups" className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Description</label>
              <textarea name="description" rows={4} placeholder="Describe the opportunity in detail..." className={`${inputClass} resize-none`} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-1.5">Sector</label>
                <input name="sector" type="text" placeholder="e.g. Fintech, Agritech" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Country</label>
                <input name="country" type="text" placeholder="e.g. United Kingdom, Canada" className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-1.5">Amount</label>
                <input name="amount" type="number" min="0" placeholder="e.g. 50000000" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Currency</label>
                <select name="currency" className={`${inputClass} appearance-none`}>
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium mb-1.5">Deadline</label>
                <input name="deadline" type="date" className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">External application URL</label>
                <input name="external_url" type="url" placeholder="https://apply.org/..." className={inputClass} />
              </div>
            </div>
            <button type="submit" className="w-full py-3 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-colors">
              Post opportunity
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
