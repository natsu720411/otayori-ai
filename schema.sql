-- Cloudflare D1 console: create tables before binding AI_RATE_DB
CREATE TABLE IF NOT EXISTS ai_rate_limits (
  bucket TEXT PRIMARY KEY,
  used INTEGER NOT NULL DEFAULT 0 CHECK(used >= 0),
  expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ai_rate_limits_expiry ON ai_rate_limits(expires_at);

-- Anonymous engagement counters (no raw IP, search terms, form content or user IDs)
-- These are also created automatically by /api/usage on its first request.
CREATE TABLE IF NOT EXISTS site_usage_daily (
  day TEXT NOT NULL,
  topic TEXT NOT NULL,
  event TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0 CHECK(total >= 0),
  PRIMARY KEY (day, topic, event)
);
