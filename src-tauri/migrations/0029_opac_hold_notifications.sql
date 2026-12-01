-- One durable admin notification for each successful OPAC hold.
CREATE TABLE opac_hold_notifications (
    reservation_id INTEGER PRIMARY KEY REFERENCES reservations(id),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
    read_at TEXT
);
CREATE INDEX opac_hold_notifications_unread ON opac_hold_notifications(read_at, reservation_id);
