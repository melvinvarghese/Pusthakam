ALTER TABLE acquisition_requests
    ADD COLUMN requesting_member_id INTEGER REFERENCES members(id) ON DELETE RESTRICT;
ALTER TABLE acquisition_requests ADD COLUMN patron_submission_key TEXT;

CREATE UNIQUE INDEX idx_acq_requests_patron_submission
    ON acquisition_requests (requesting_member_id, patron_submission_key)
    WHERE requesting_member_id IS NOT NULL;
