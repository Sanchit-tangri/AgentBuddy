CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL,
  xp INT NOT NULL DEFAULT 50,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, topic_id)
);

CREATE TABLE IF NOT EXISTS learner_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  completed_topics TEXT[] NOT NULL DEFAULT '{}',
  preferred_languages TEXT[] NOT NULL DEFAULT '{}',
  strengths TEXT[] NOT NULL DEFAULT '{}',
  weaknesses TEXT[] NOT NULL DEFAULT '{}',
  recurring_habits_to_fix TEXT[] NOT NULL DEFAULT '{}',
  current_level TEXT NOT NULL DEFAULT 'beginner',
  recent_summary TEXT NOT NULL DEFAULT 'New learner starting CS and Full-Stack fundamentals.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lesson_cache (
  cache_key TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL,
  language TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS code_submissions (
  id SERIAL PRIMARY KEY,
  cache_key TEXT UNIQUE NOT NULL,
  user_id TEXT NOT NULL DEFAULT 'default',
  topic_id TEXT NOT NULL,
  language TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  review_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
