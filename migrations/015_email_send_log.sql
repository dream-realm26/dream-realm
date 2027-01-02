-- Count of emails sent through Resend. No message body is stored.
-- Safe to run more than once. The app also applies this on first database use.

CREATE TABLE IF NOT EXISTS email_send_log (
  id TEXT PRIMARY KEY,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  email_type TEXT NOT NULL,
  success BOOLEAN NOT NULL,
  recipient_hash TEXT
);

CREATE INDEX IF NOT EXISTS email_send_log_sent_at_idx ON email_send_log (sent_at);
