CREATE TABLE serial_issues_new (
    id                      INTEGER PRIMARY KEY,
    subscription_id         INTEGER NOT NULL REFERENCES serial_subscriptions(id) ON DELETE CASCADE,
    issue_number            TEXT NOT NULL DEFAULT '',
    volume                  TEXT CHECK (length(trim(volume)) > 0),
    expected_date           TEXT NOT NULL CHECK (expected_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
    received_date           TEXT,
    status                  TEXT NOT NULL DEFAULT 'expected' CHECK (status IN ('expected', 'received', 'missing', 'claimed', 'cancelled')),
    barcode                 TEXT,
    accession_no            TEXT,
    physical_item_id        INTEGER REFERENCES physical_items(id) ON DELETE SET NULL,
    claim_count             INTEGER NOT NULL DEFAULT 0 CHECK (claim_count >= 0),
    claim_date              TEXT,
    notes                   TEXT,
    received_by             INTEGER REFERENCES staff_users(id) ON DELETE SET NULL,
    created_at              TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
    updated_at              TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
    CHECK (volume IS NOT NULL OR length(trim(issue_number)) > 0)
);

INSERT INTO serial_issues_new (id, subscription_id, issue_number, expected_date, received_date, status, barcode, accession_no, physical_item_id, claim_count, claim_date, notes, received_by, created_at, updated_at)
SELECT id, subscription_id, issue_number, expected_date, received_date, status, barcode, accession_no, physical_item_id, claim_count, claim_date, notes, received_by, created_at, updated_at FROM serial_issues;
DROP TABLE serial_issues;
ALTER TABLE serial_issues_new RENAME TO serial_issues;

CREATE INDEX idx_serial_issues_sub ON serial_issues (subscription_id);
CREATE INDEX idx_serial_issues_status ON serial_issues (status);
CREATE INDEX idx_serial_issues_expected ON serial_issues (expected_date);
CREATE UNIQUE INDEX idx_serial_issue_designation ON serial_issues (subscription_id, COALESCE(volume, ''), issue_number);
