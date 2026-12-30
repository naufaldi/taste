CREATE TABLE owner (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  issuer TEXT NOT NULL,
  audience TEXT NOT NULL,
  subject TEXT NOT NULL
);

CREATE TABLE connections (
  id TEXT PRIMARY KEY,
  digest TEXT NOT NULL UNIQUE,
  via TEXT NOT NULL CHECK (via IN ('chrome', 'dots', 'grok-bot')),
  expires_at INTEGER NOT NULL
);

CREATE TABLE captures (
  id TEXT PRIMARY KEY,
  subject TEXT NOT NULL,
  hash TEXT NOT NULL,
  version INTEGER NOT NULL CHECK (version > 0),
  captured_at TEXT NOT NULL,
  via TEXT NOT NULL,
  metadata TEXT NOT NULL,
  media_type TEXT,
  preview TEXT NOT NULL CHECK (preview IN ('pending', 'ready', 'failed', 'blocked')),
  deleting INTEGER NOT NULL DEFAULT 0,
  UNIQUE (subject, hash),
  UNIQUE (subject, version)
);
CREATE INDEX captures_recent ON captures (captured_at DESC, id DESC);

CREATE TABLE receipts (
  client TEXT NOT NULL,
  request_id TEXT NOT NULL,
  digest TEXT NOT NULL,
  capture_id TEXT NOT NULL,
  status TEXT NOT NULL,
  version INTEGER NOT NULL,
  preview TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (client, request_id)
);
CREATE INDEX receipt_expiry ON receipts (expires_at);
CREATE INDEX receipt_status ON receipts (capture_id, client);

CREATE TABLE pending_uploads (
  id TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);
CREATE INDEX upload_expiry ON pending_uploads (expires_at);
