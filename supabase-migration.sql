-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  "openId" VARCHAR(64) NOT NULL UNIQUE,
  name TEXT,
  email VARCHAR(320),
  "loginMethod" VARCHAR(64),
  role VARCHAR(10) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "lastSignedIn" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create themes table
CREATE TABLE IF NOT EXISTS themes (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  "order" INT NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id BIGSERIAL PRIMARY KEY,
  "themeId" BIGINT NOT NULL REFERENCES themes(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  "order" INT NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create recordings table
CREATE TABLE IF NOT EXISTS recordings (
  id BIGSERIAL PRIMARY KEY,
  "userId" BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  "themeId" BIGINT NOT NULL REFERENCES themes(id) ON DELETE CASCADE,
  "s3Key" VARCHAR(512) NOT NULL,
  "s3Url" TEXT NOT NULL,
  duration INT NOT NULL DEFAULT 0,
  "fileSize" INT NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_recordings_user_id ON recordings("userId");
CREATE INDEX IF NOT EXISTS idx_recordings_theme_id ON recordings("themeId");
CREATE INDEX IF NOT EXISTS idx_questions_theme_id ON questions("themeId");
CREATE INDEX IF NOT EXISTS idx_users_open_id ON users("openId");

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE recordings ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for themes (public read)
CREATE POLICY "themes_public_read" ON themes
  FOR SELECT USING (true);

-- Create RLS policies for questions (public read)
CREATE POLICY "questions_public_read" ON questions
  FOR SELECT USING (true);

-- Create RLS policies for recordings (users can only see their own)
CREATE POLICY "recordings_user_read" ON recordings
  FOR SELECT USING (
    auth.uid()::text = "userId"::text OR 
    EXISTS (SELECT 1 FROM users WHERE id = "userId" AND role = 'admin')
  );

-- Create RLS policies for users (users can only see their own)
CREATE POLICY "users_read_own" ON users
  FOR SELECT USING (auth.uid()::text = "openId");
