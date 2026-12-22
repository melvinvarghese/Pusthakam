CREATE TABLE course_reserves (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL COLLATE NOCASE UNIQUE,
    loan_days INTEGER NOT NULL CHECK (loan_days BETWEEN 1 AND 30),
    archived_at TEXT
);

CREATE TABLE course_reserve_copies (
    course_id INTEGER NOT NULL REFERENCES course_reserves(id) ON DELETE CASCADE,
    item_id INTEGER NOT NULL REFERENCES physical_items(id) ON DELETE RESTRICT,
    PRIMARY KEY (course_id, item_id)
);
CREATE INDEX idx_course_reserve_item ON course_reserve_copies(item_id);

CREATE TABLE copy_bookings (
    id INTEGER PRIMARY KEY,
    item_id INTEGER NOT NULL REFERENCES physical_items(id) ON DELETE RESTRICT,
    member_id INTEGER NOT NULL REFERENCES members(id) ON DELETE RESTRICT,
    starts_on TEXT NOT NULL,
    ends_on TEXT NOT NULL CHECK (ends_on >= starts_on),
    cancelled_at TEXT
);
CREATE INDEX idx_copy_bookings_item ON copy_bookings(item_id, starts_on, ends_on)
    WHERE cancelled_at IS NULL;
