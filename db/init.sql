CREATE TABLE IF NOT EXISTS links (
    id           SERIAL PRIMARY KEY,
    code         VARCHAR(32) NOT NULL UNIQUE,
    original_url TEXT        NOT NULL,
    clicks       INTEGER     NOT NULL DEFAULT 0 CHECK (clicks >= 0),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT links_code_format CHECK (code ~ '^[A-Za-z0-9_-]{3,32}$')
);