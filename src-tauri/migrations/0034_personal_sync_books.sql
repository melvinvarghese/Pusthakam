CREATE TABLE personal_sync_setup (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    authority_id TEXT NOT NULL,
    replica_device TEXT,
    cursor INTEGER NOT NULL DEFAULT 0 CHECK (cursor >= 0)
);

CREATE TABLE personal_sync_devices (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES staff_users(id) ON DELETE RESTRICT,
    name TEXT NOT NULL,
    revoked_at TEXT
);

CREATE TABLE personal_sync_books (
    device_id TEXT NOT NULL,
    operation_id TEXT NOT NULL,
    record_id INTEGER NOT NULL UNIQUE REFERENCES bibliographic_records(id) ON DELETE RESTRICT,
    PRIMARY KEY (device_id, operation_id)
);

CREATE TABLE personal_sync_outbox (
    device_id TEXT NOT NULL,
    operation_id TEXT NOT NULL,
    body TEXT NOT NULL,
    PRIMARY KEY (device_id, operation_id),
    FOREIGN KEY (device_id, operation_id) REFERENCES personal_sync_books(device_id, operation_id)
);

CREATE TABLE personal_sync_feed (
    sequence INTEGER PRIMARY KEY,
    device_id TEXT NOT NULL,
    operation_id TEXT NOT NULL,
    body TEXT NOT NULL,
    UNIQUE (device_id, operation_id),
    FOREIGN KEY (device_id, operation_id) REFERENCES personal_sync_books(device_id, operation_id)
);
