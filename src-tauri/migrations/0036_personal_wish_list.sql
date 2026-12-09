CREATE TABLE personal_wish_list (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT,
    isbn TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
    archived_at TEXT,
    record_id INTEGER REFERENCES bibliographic_records(id)
);
