ALTER TABLE bibliographic_records ADD COLUMN reading_status TEXT NOT NULL DEFAULT 'to_read'
    CHECK (reading_status IN ('to_read', 'reading', 'finished'));
ALTER TABLE bibliographic_records ADD COLUMN private_reading_notes TEXT;
