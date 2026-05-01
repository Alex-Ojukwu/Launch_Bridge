import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import PostCard from '@/components/PostCard'
import CreatePostBox from '@/components/CreatePostBox'

export default async function PostsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>
}) {
  const { filter } = await searchParams

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const admin = createAdminClient()

  let query = admin
    .from('posts')
    .select('*, profiles!author_id(id, full_name, headline, avatar_url, side, seeker_type, giver_type)')
    .eq('is_flagged', false)
    .order('created_at', { ascending: false })
    .limit(40)

  if (filter === 'top') {
    query = admin
      .from('posts')
      .select('*, profiles!author_id(id, full_name, headline, avatar_url, side, seeker_type, giver_type)')
      .eq('is_flagged', false)
      .order('like_count', { ascending: false })
      .limit(40)
  }

  const { data: posts } = await query
  const { data: profile } = await admin
    .from('profiles')
    .select('id, full_name, avatar_url')
    .eq('id', user.id)
    .single()

  return (
    <main className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-bold">Posts</h1>
          <div className="flex gap-2">
            <a
              href="/posts"
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                !filter ? 'bg-primary text-white border-primary' : 'bg-white border-black/10 text-foreground/70 hover:border-primary/40'
              }`}
            >
              Latest
            </a>
            <a
              href="/posts?filter=top"
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                filter === 'top' ? 'bg-primary text-white border-primary' : 'bg-white border-black/10 text-foreground/70 hover:border-primary/40'
              }`}
            >
              Top
            </a>
          </div>
        </div>

        <CreatePostBox profile={profile} />

        {!posts?.length ? (
          <div className="bg-white rounded-2xl border border-dashed border-black/15 p-12 text-center">
            <p className="text-foreground/50 text-sm">No posts yet. Be the first to share something.</p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} currentUserId={user.id} />)
        )}
      </div>
    </main>
  )
}
