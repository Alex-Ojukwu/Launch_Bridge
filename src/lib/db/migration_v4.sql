-- LaunchBridge v4 Migration
-- Run this in your Supabase SQL editor

-- New tables for profile dashboard
CREATE TABLE IF NOT EXISTS offerings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT CHECK (category IN (
    'skill', 'service', 'product', 'investment',
    'visa', 'scholarship', 'opportunity', 'other'
  )),
  description TEXT,
  proficiency TEXT CHECK (proficiency IN ('beginner', 'intermediate', 'expert')),
  amount TEXT,
  external_link TEXT,
  image_urls TEXT[],
  video_url TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  entry_type TEXT CHECK (entry_type IN (
    'work', 'education', 'certification',
    'achievement', 'investment_made', 'company_founded'
  )),
  title TEXT NOT NULL,
  organisation TEXT,
  start_date DATE,
  end_date DATE,
  is_current BOOLEAN DEFAULT FALSE,
  description TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS portfolio_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  item_type TEXT CHECK (item_type IN ('image', 'video', 'document')),
  title TEXT,
  description TEXT,
  file_url TEXT NOT NULL,
  thumbnail_url TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- New columns on profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS open_to_opportunities BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS profile_views INT DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS notification_settings JSONB DEFAULT '{}';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS privacy_settings JSONB DEFAULT '{}';

-- Unique constraint on matches for AI matching upserts
ALTER TABLE matches ADD CONSTRAINT matches_seeker_giver_unique UNIQUE (seeker_id, giver_id);

-- RLS for offerings
ALTER TABLE offerings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View all offerings" ON offerings FOR SELECT USING (true);
CREATE POLICY "Manage own offerings" ON offerings USING (owner_id = auth.uid());

-- RLS for experiences
ALTER TABLE experiences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View all experiences" ON experiences FOR SELECT USING (true);
CREATE POLICY "Manage own experiences" ON experiences USING (owner_id = auth.uid());

-- RLS for portfolio_items
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View all portfolio items" ON portfolio_items FOR SELECT USING (true);
CREATE POLICY "Manage own portfolio" ON portfolio_items USING (owner_id = auth.uid());
