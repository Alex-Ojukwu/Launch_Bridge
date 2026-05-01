'use client'

import { useActionState } from 'react'
import { createPost } from '@/app/actions/posts'
import Avatar from './Avatar'

interface Props {
  profile: { id: string; full_name: string | null; avatar_url: string | null } | null
}

export default function CreatePostBox({ profile }: Props) {
  const [state, action, pending] = useActionState(createPost, undefined)

  return (
    <div className="bg-white rounded-2xl border border-black/5 shadow-sm p-4">
      <form action={action} className="space-y-3">
        <div className="flex gap-3">
          <Avatar src={profile?.avatar_url} name={profile?.full_name} size="md" />
          <textarea
            name="content"
            rows={2}
            placeholder="Share an update, milestone, or insight..."
            className="flex-1 resize-none text-sm px-3 py-2.5 rounded-xl border border-black/10 bg-background text-foreground placeholder:text-foreground/40 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
        {state?.error && (
          <p className="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{state.error}</p>
        )}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={pending}
            className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {pending ? 'Posting…' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  )
}
