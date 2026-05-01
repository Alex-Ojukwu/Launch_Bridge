export type SeekerType =
  | 'startup_founder'
  | 'business_owner'
  | 'graduate'
  | 'tradesperson'
  | 'researcher'
  | 'creative'
  | 'social_enterprise'

export type GiverType =
  | 'angel'
  | 'vc'
  | 'diaspora'
  | 'corporate_venture'
  | 'impact_fund'
  | 'foreign_employer'
  | 'visa_sponsor'
  | 'accelerator'
  | 'recruitment_agency'
  | 'scout'
  | 'scholarship_body'
  | 'listing'

export interface Profile {
  id: string
  side: 'seeker' | 'giver'
  seeker_type: SeekerType | null
  giver_type: GiverType | null
  full_name: string | null
  email: string | null
  avatar_url: string | null
  cover_photo_url: string | null
  location: string | null
  bio: string | null
  headline: string | null
  is_verified: boolean
  follower_count: number
  connection_count: number
  created_at: string
}

export interface BusinessProfile {
  id: string
  owner_id: string
  profile_type: 'startup' | 'small_business' | 'social_enterprise' | null
  name: string
  tagline: string | null
  description: string | null
  sector: string | null
  stage: 'idea' | 'mvp' | 'early_revenue' | 'growth' | null
  funding_target: number | null
  funding_currency: string
  amount_raised: number
  website: string | null
  logo_url: string | null
  pitch_deck_url: string | null
  ai_pitch: string | null
  is_active: boolean
  created_at: string
}

export interface TalentProfile {
  id: string
  owner_id: string
  talent_type: 'graduate' | 'tradesperson' | 'researcher' | 'creative' | null
  headline: string | null
  summary: string | null
  degree: string | null
  institution: string | null
  graduation_year: number | null
  skills: string[] | null
  certifications: string[] | null
  portfolio_url: string | null
  cv_url: string | null
  media_url: string | null
  seeking: string[] | null
  preferred_countries: string[] | null
  ai_bio: string | null
  is_active: boolean
  created_at: string
}

export interface GiverProfile {
  id: string
  giver_id: string
  organisation_name: string | null
  giver_type: GiverType | null
  description: string | null
  website: string | null
  logo_url: string | null
  investment_sectors: string[] | null
  preferred_stages: string[] | null
  min_ticket_size: number | null
  max_ticket_size: number | null
  ticket_currency: string
  investment_thesis: string | null
  roles_available: string[] | null
  countries: string[] | null
  visa_types: string[] | null
  relocation_support: boolean
  talent_types_sought: string[] | null
  scholarship_fields: string[] | null
  deadline: string | null
  created_at: string
}

export interface Connection {
  id: string
  requester_id: string
  receiver_id: string
  status: 'pending' | 'accepted' | 'declined'
  created_at: string
}

export interface Post {
  id: string
  author_id: string
  content: string | null
  post_type: 'text' | 'image' | 'article' | 'milestone' | 'poll' | 'reshare'
  image_urls: string[] | null
  article_title: string | null
  article_body: string | null
  milestone_type: string | null
  poll_options: Record<string, unknown> | null
  poll_ends_at: string | null
  reshared_post_id: string | null
  hashtags: string[] | null
  like_count: number
  comment_count: number
  repost_count: number
  is_flagged: boolean
  created_at: string
}

export interface Opportunity {
  id: string
  posted_by: string
  category: 'investment' | 'job' | 'visa' | 'accelerator' | 'scholarship' | 'scouting' | 'recruitment' | 'investment_product'
  title: string
  description: string | null
  sector: string | null
  country: string | null
  amount: number | null
  currency: string
  stage: string | null
  deadline: string | null
  external_url: string | null
  is_approved: boolean
  is_active: boolean
  application_count: number
  save_count: number
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: string
  title: string | null
  body: string | null
  link: string | null
  is_read: boolean
  created_at: string
}

export interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  is_read: boolean
  created_at: string
}

export interface Match {
  id: string
  seeker_id: string
  giver_id: string
  match_score: number | null
  match_reason: string | null
  status: 'pending' | 'interested' | 'dismissed'
  created_at: string
}
