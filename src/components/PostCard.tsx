import Link from 'next/link'
import Avatar from './Avatar'

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h`
  return `${Math.floor(hrs / 24)}d`
}

const SUB_TYPE_LABELS: Record<string, string> = {
  startup_founder: 'Founder', business_owner: 'Business', graduate: 'Graduate',
  tradesperson: 'Tradesperson', researcher: 'Researcher', creative: 'Creative',
  social_enterprise: 'NGO', angel: 'Angel', vc: 'VC', diaspora: 'Diaspora',
  impact_fund: 'Impact', foreign_employer: 'Employer', visa_sponsor: 'Visa Sponsor',
  accelerator: 'Accelerator', recruitment_agency: 'Recruiter', scout: 'Scout',
  scholarship_body: 'Scholarship', corporate_venture: 'Corp VC', listing: 'Bank',
}

interface Author {
  id: string
  full_name: string | null
  headline: string | null
  avatar_url: string | null
  side: string | null
  seeker_type: string | null
  giver_type: string | null
}

interface Post {
  id: string
  content: string | null
  post_type: string
  like_count: number
  comment_count: number
  created_at: string
  profiles: Author
}

interface Props {
  post: Post
  currentUserId: string
}

export default function PostCard({ post, currentUserId }: Props) {
  const author = post.profiles
  const subType = author?.seeker_type ?? author?.giver_type

  return (
    <article className="bg-white rounded-2xl border border-black/5 shadow-sm p-5">
      {/* Author */}
      <div className="flex items-start gap-3 mb-4">
        <Link href={`/profile/${author?.id}`}>
          <Avatar src={author?.avatar_url} name={author?.full_name} size="lg" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link href={`/profile/${author?.id}`} className="font-semibold text-sm hover:underline">
              {author?.full_name ?? 'Anonymous'}
            </Link>
            {subType && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                {SUB_TYPE_LABELS[subType] ?? subType}
              </span>
            )}
          </div>
          {author?.headline && (
            <p className="text-xs text-foreground/50 mt-0.5 truncate">{author.headline}</p>
          )}
          <p className="text-[10px] text-foreground/30 mt-0.5">{timeAgo(post.created_at)}</p>
        </div>
      </div>

      {/* Content */}
      {post.content && (
        <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-line">{post.content}</p>
      )}

      {/* Reactions bar */}
      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-black/5">
        <button className="flex items-center gap-1.5 text-xs text-foreground/50 hover:text-primary transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" />
            <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
          </svg>
          <span>{post.like_count > 0 ? post.like_count : ''} Like</span>
        </button>
        <button className="flex items-center gap-1.5 text-xs text-foreground/50 hover:text-primary transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>{post.comment_count > 0 ? post.comment_count : ''} Comment</span>
        </button>
        <button className="flex items-center gap-1.5 text-xs text-foreground/50 hover:text-primary transition-colors ml-auto">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          Repost
        </button>
      </div>
    </article>
  )
}
