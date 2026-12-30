ALTER TABLE captures ADD COLUMN preview_attempts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE captures ADD COLUMN preview_reason TEXT;
ALTER TABLE captures ADD COLUMN preview_due INTEGER NOT NULL DEFAULT 0;
ALTER TABLE captures ADD COLUMN preview_ticket TEXT;
ALTER TABLE captures ADD COLUMN preview_key TEXT;
CREATE INDEX previews_due ON captures(preview_due) WHERE deleting = 0 AND preview = 'pending';
