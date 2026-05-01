-- LaunchBridge v3 Schema
-- Run this entire file in the Supabase SQL Editor

-- ── Profiles (base, all users) ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  side TEXT NOT NULL CHECK (side IN ('seeker', 'giver')),
  seeker_type TEXT CHECK (seeker_type IN (
    'startup_founder', 'business_owner', 'graduate',
    'tradesperson', 'researcher', 'creative', 'social_enterprise'
  )),
  giver_type TEXT CHECK (giver_type IN (
    'angel', 'vc', 'diaspora', 'corporate_venture', 'impact_fund',
    'foreign_employer', 'visa_sponsor', 'accelerator',
    'recruitment_agency', 'scout', 'scholarship_body', 'listing'
  )),
  full_name TEXT,
  email TEXT,
  avatar_url TEXT,
  cover_photo_url TEXT,
  location TEXT,
  bio TEXT,
  headline TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  follower_count INT DEFAULT 0,
  connection_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Business profiles (startup founders, business owners, social enterprises) ──
CREATE TABLE IF NOT EXISTS business_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  profile_type TEXT CHECK (profile_type IN ('startup', 'small_business', 'social_enterprise')),
  name TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  sector TEXT,
  stage TEXT CHECK (stage IN ('idea', 'mvp', 'early_revenue', 'growth')),
  funding_target NUMERIC,
  funding_currency TEXT DEFAULT 'NGN',
  amount_raised NUMERIC DEFAULT 0,
  website TEXT,
  logo_url TEXT,
  pitch_deck_url TEXT,
  ai_pitch TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Talent profiles (graduates, tradespeople, researchers, creatives) ──────
CREATE TABLE IF NOT EXISTS talent_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  talent_type TEXT CHECK (talent_type IN ('graduate', 'tradesperson', 'researcher', 'creative')),
  headline TEXT,
  summary TEXT,
  degree TEXT,
  institution TEXT,
  graduation_year INT,
  skills TEXT[],
  certifications TEXT[],
  portfolio_url TEXT,
  cv_url TEXT,
  media_url TEXT,
  seeking TEXT[],
  preferred_countries TEXT[],
  ai_bio TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Giver profiles ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS giver_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  giver_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  organisation_name TEXT,
  giver_type TEXT,
  description TEXT,
  website TEXT,
  logo_url TEXT,
  investment_sectors TEXT[],
  preferred_stages TEXT[],
  min_ticket_size NUMERIC,
  max_ticket_size NUMERIC,
  ticket_currency TEXT DEFAULT 'NGN',
  investment_thesis TEXT,
  roles_available TEXT[],
  countries TEXT[],
  visa_types TEXT[],
  relocation_support BOOLEAN DEFAULT FALSE,
  talent_types_sought TEXT[],
  scholarship_fields TEXT[],
  deadline DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Connections (bidirectional, require acceptance) ────────────────────────
CREATE TABLE IF NOT EXISTS connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(requester_id, receiver_id)
);

-- ── Follows (one-directional) ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS follows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  following_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
);

-- ── Posts ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT,
  post_type TEXT CHECK (post_type IN ('text', 'image', 'article', 'milestone', 'poll', 'reshare')),
  image_urls TEXT[],
  article_title TEXT,
  article_body TEXT,
  milestone_type TEXT,
  poll_options JSONB,
  poll_ends_at TIMESTAMPTZ,
  reshared_post_id UUID REFERENCES posts(id) ON DELETE SET NULL,
  hashtags TEXT[],
  like_count INT DEFAULT 0,
  comment_count INT DEFAULT 0,
  repost_count INT DEFAULT 0,
  is_flagged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Post reactions ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS post_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  reaction TEXT CHECK (reaction IN ('like', 'celebrate', 'support', 'insightful')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- ── Comments ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  parent_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  like_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Opportunities board ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  posted_by UUID REFERENCES profiles(id) ON DELETE CASCADE,
  category TEXT CHECK (category IN (
    'investment', 'job', 'visa', 'accelerator',
    'scholarship', 'scouting', 'recruitment', 'investment_product'
  )),
  title TEXT NOT NULL,
  description TEXT,
  sector TEXT,
  country TEXT,
  amount NUMERIC,
  currency TEXT DEFAULT 'NGN',
  stage TEXT,
  deadline DATE,
  external_url TEXT,
  is_approved BOOLEAN DEFAULT TRUE,
  requires_admin_approval BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  application_count INT DEFAULT 0,
  save_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Saved opportunities ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS saved_opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, opportunity_id)
);

-- ── Opportunity applications ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS opportunity_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID REFERENCES opportunities(id) ON DELETE CASCADE,
  applicant_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  message TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'viewed', 'shortlisted', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Notifications ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT,
  body TEXT,
  link TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── AI Matches ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seeker_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  giver_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  match_score NUMERIC,
  match_reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'interested', 'dismissed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Messages ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── Indexes ────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_connections_requester ON connections(requester_id);
CREATE INDEX IF NOT EXISTS idx_connections_receiver ON connections(receiver_id);
CREATE INDEX IF NOT EXISTS idx_follows_follower ON follows(follower_id);
CREATE INDEX IF NOT EXISTS idx_follows_following ON follows(following_id);
CREATE INDEX IF NOT EXISTS idx_posts_author_created ON posts(author_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS idx_opportunities_category ON opportunities(category, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_matches_seeker ON matches(seeker_id);
CREATE INDEX IF NOT EXISTS idx_matches_giver ON matches(giver_id);

-- ── Row Level Security ─────────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE talent_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE giver_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE opportunity_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Profiles: anyone authenticated can read, only own row to update
CREATE POLICY "profiles_read" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Business profiles: anyone authenticated reads, owner writes
CREATE POLICY "business_profiles_read" ON business_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "business_profiles_write" ON business_profiles FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

-- Talent profiles
CREATE POLICY "talent_profiles_read" ON talent_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "talent_profiles_write" ON talent_profiles FOR ALL TO authenticated USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());

-- Giver profiles
CREATE POLICY "giver_profiles_read" ON giver_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "giver_profiles_write" ON giver_profiles FOR ALL TO authenticated USING (giver_id = auth.uid()) WITH CHECK (giver_id = auth.uid());

-- Connections
CREATE POLICY "connections_read" ON connections FOR SELECT TO authenticated USING (requester_id = auth.uid() OR receiver_id = auth.uid());
CREATE POLICY "connections_write" ON connections FOR ALL TO authenticated USING (requester_id = auth.uid() OR receiver_id = auth.uid());

-- Follows
CREATE POLICY "follows_read" ON follows FOR SELECT TO authenticated USING (true);
CREATE POLICY "follows_write" ON follows FOR ALL TO authenticated USING (follower_id = auth.uid());

-- Posts: all authenticated can read, owner writes
CREATE POLICY "posts_read" ON posts FOR SELECT TO authenticated USING (true);
CREATE POLICY "posts_write" ON posts FOR ALL TO authenticated USING (author_id = auth.uid()) WITH CHECK (author_id = auth.uid());

-- Post reactions
CREATE POLICY "reactions_read" ON post_reactions FOR SELECT TO authenticated USING (true);
CREATE POLICY "reactions_write" ON post_reactions FOR ALL TO authenticated USING (user_id = auth.uid());

-- Comments
CREATE POLICY "comments_read" ON comments FOR SELECT TO authenticated USING (true);
CREATE POLICY "comments_write" ON comments FOR ALL TO authenticated USING (author_id = auth.uid());

-- Opportunities: all authenticated read, owner writes
CREATE POLICY "opportunities_read" ON opportunities FOR SELECT TO authenticated USING (true);
CREATE POLICY "opportunities_write" ON opportunities FOR ALL TO authenticated USING (posted_by = auth.uid());

-- Saved opportunities
CREATE POLICY "saved_read" ON saved_opportunities FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "saved_write" ON saved_opportunities FOR ALL TO authenticated USING (user_id = auth.uid());

-- Applications
CREATE POLICY "applications_read" ON opportunity_applications FOR SELECT TO authenticated USING (applicant_id = auth.uid());
CREATE POLICY "applications_write" ON opportunity_applications FOR INSERT TO authenticated WITH CHECK (applicant_id = auth.uid());

-- Notifications: own only
CREATE POLICY "notifications_own" ON notifications FOR ALL TO authenticated USING (user_id = auth.uid());

-- Matches: both parties can read
CREATE POLICY "matches_read" ON matches FOR SELECT TO authenticated USING (seeker_id = auth.uid() OR giver_id = auth.uid());

-- Messages: own threads only
CREATE POLICY "messages_read" ON messages FOR SELECT TO authenticated USING (sender_id = auth.uid() OR receiver_id = auth.uid());
CREATE POLICY "messages_insert" ON messages FOR INSERT TO authenticated WITH CHECK (sender_id = auth.uid());
