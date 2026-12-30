-- Private beta usage counters only; no transcripts or profile information are stored.
CREATE TABLE IF NOT EXISTS wolfie_ai_usage (
  id integer PRIMARY KEY CHECK (id=1),
  day_bucket date NOT NULL DEFAULT CURRENT_DATE,
  month_bucket date NOT NULL DEFAULT date_trunc('month',CURRENT_DATE)::date,
  daily_count integer NOT NULL DEFAULT 0 CHECK (daily_count>=0),
  monthly_count integer NOT NULL DEFAULT 0 CHECK (monthly_count>=0)
);
INSERT INTO wolfie_ai_usage (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
