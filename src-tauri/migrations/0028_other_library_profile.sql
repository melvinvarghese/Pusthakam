-- Extend the profile CHECK list without changing existing library identity or timestamps.
-- No tables in schema 27 reference libraries by foreign key, and it has no dependent views/triggers.
CREATE TABLE libraries_next (
    id          INTEGER PRIMARY KEY CHECK (id = 1),
    name        TEXT NOT NULL CHECK (length(trim(name)) > 0),
    profile     TEXT NOT NULL CHECK (profile IN
                  ('school','college','university','public','special','research','institutional','private','other')),
    address     TEXT,
    contact     TEXT,
    currency    TEXT NOT NULL CHECK (length(currency) = 3),
    locale      TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
    updated_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
);

INSERT INTO libraries_next (id, name, profile, address, contact, currency, locale, created_at, updated_at)
SELECT id, name, profile, address, contact, currency, locale, created_at, updated_at FROM libraries;
DROP TABLE libraries;
ALTER TABLE libraries_next RENAME TO libraries;
