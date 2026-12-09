CREATE TABLE loans_next (
    id INTEGER PRIMARY KEY,
    item_id INTEGER NOT NULL REFERENCES physical_items(id) ON DELETE RESTRICT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
    item_category_id INTEGER NOT NULL REFERENCES item_categories(id) ON DELETE RESTRICT,
    issued_by INTEGER NOT NULL REFERENCES staff_users(id) ON DELETE RESTRICT,
    issued_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now')),
    due_on TEXT,
    returned_at TEXT,
    returned_by INTEGER REFERENCES staff_users(id) ON DELETE RESTRICT,
    return_condition TEXT CHECK (return_condition IN ('available','damaged','lost')),
    CHECK ((returned_at IS NULL) = (returned_by IS NULL))
);

INSERT INTO loans_next (id, item_id, member_id, item_category_id, issued_by, issued_at, due_on,
                        returned_at, returned_by, return_condition)
SELECT id, item_id, member_id, item_category_id, issued_by, issued_at, due_on,
       returned_at, returned_by, return_condition FROM loans;

DROP TABLE loans;
ALTER TABLE loans_next RENAME TO loans;
CREATE UNIQUE INDEX loans_one_open_per_copy ON loans (item_id) WHERE returned_at IS NULL;
CREATE INDEX loans_open_member_category ON loans (member_id, item_category_id) WHERE returned_at IS NULL;
