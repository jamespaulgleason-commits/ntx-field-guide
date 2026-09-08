-- 0001_init_schema.sql
-- Texas Peace Officer Field Guide — accounts, auth, and subscription state.
--
-- Design notes:
--   * Auth is magic-link only (no password column, by design).
--   * subscription_status / subscription_current_period_end live directly on
--     users, kept in sync by the Stripe webhook handler (Phase 3). This is
--     the field the content-gating check (Phase 4) reads.
--   * sessions.last_verified_at is the anchor for the 14-day offline grace
--     period: the service worker/API refuses to extend offline access past
--     14 days from this timestamp without a fresh online check.
--   * stripe_events exists purely for webhook idempotency — Stripe can and
--     does redeliver the same event; without this table a redelivered
--     "subscription cancelled" event could double-process.

CREATE TABLE users (
  id                                TEXT PRIMARY KEY,        -- uuid, generated at signup
  email                             TEXT NOT NULL UNIQUE,
  created_at                        TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at                     TEXT,
  stripe_customer_id                TEXT UNIQUE,
  subscription_status               TEXT NOT NULL DEFAULT 'none',
                                     -- 'none' | 'active' | 'past_due' | 'canceled'
  subscription_current_period_end   TEXT                     -- ISO 8601; NULL if never subscribed
);

CREATE TABLE magic_links (
  token       TEXT PRIMARY KEY,     -- random 32-byte hex, the value emailed to the user
  email       TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at  TEXT NOT NULL,        -- short-lived: 15 minutes from creation
  used_at     TEXT                  -- NULL until consumed; a used token is never valid again
);

CREATE TABLE sessions (
  token              TEXT PRIMARY KEY,   -- random session token, stored in an httpOnly cookie
  user_id            TEXT NOT NULL REFERENCES users(id),
  created_at         TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at         TEXT NOT NULL,      -- hard cap on session lifetime (e.g. 90 days)
  last_verified_at   TEXT NOT NULL       -- updated each time we confirm the subscription is
                                          -- active; the 14-day offline grace window is measured
                                          -- from this, not from created_at
);

CREATE TABLE stripe_events (
  id           TEXT PRIMARY KEY,   -- Stripe's event id (evt_...) — enforces idempotency
  type         TEXT NOT NULL,
  received_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_sessions_user   ON sessions(user_id);
CREATE INDEX idx_magic_links_email ON magic_links(email);
