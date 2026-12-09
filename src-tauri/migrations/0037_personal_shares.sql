CREATE TABLE personal_shares (
    id INTEGER PRIMARY KEY,
    label TEXT NOT NULL,
    token_hash TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
    revoked_at TEXT
);

CREATE TABLE personal_share_books (
    share_id INTEGER NOT NULL REFERENCES personal_shares(id),
    record_id INTEGER NOT NULL REFERENCES bibliographic_records(id),
    PRIMARY KEY (share_id, record_id)
);
