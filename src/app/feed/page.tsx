import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createPost } from '@/app/actions/posts'
import PostCard from '@/components/PostCard'
import CreatePostBox from '@/components/CreatePostBox'

export default async function FeedPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()

  const { data: profileCheck } = await admin.from('profiles').select('id').eq('id', user.id).single()
  if (!profileCheck) redirect('/profile/create')

  // Get followed + connected user IDs
  const [{ data: follows }, { data: connections }] = await Promise.all([
    admin.from('follows').select('following_id').eq('follower_id', user.id),
    admin.from('connections').select('requester_id, receiver_id').or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`).eq('status', 'accepted'),
  ])

  const networkIds = new Set<string>([user.id])
  follows?.forEach((f) => networkIds.add(f.following_id as string))
  connections?.forEach((c) => {
    networkIds.add(c.requester_id as string)
    networkIds.add(c.receiver_id as string)
  })

  const { data: posts } = await admin
    .from('posts')
    .select('*, profiles!author_id(id, full_name, headline, avatar_url, side, seeker_type, giver_type)')
    .in('author_id', Array.from(networkIds))
    .eq('is_flagged', false)
    .order('created_at', { ascending: false })
    .limit(30)

  const { data: profile } = await admin
    .from('profiles')
    .select('id, full_name, avatar_url, headline, side')
    .eq('id', user.id)
    .single()

  return (
    <main className="min-h-screen bg-background py-6 px-4">
      <div className="max-w-2xl mx-auto space-y-4">
        <CreatePostBox profile={profile} />

        {!posts?.length ? (
          <div className="bg-white rounded-2xl border border-dashed border-black/15 p-12 text-center">
            <p className="text-foreground/50 text-sm mb-3">Your feed is empty — connect with people to see their posts.</p>
            <Link href="/network" className="text-primary text-sm font-semibold hover:underline">
              Build your network →
            </Link>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} currentUserId={user.id} />)
        )}
      </div>
    </main>
  )
}
