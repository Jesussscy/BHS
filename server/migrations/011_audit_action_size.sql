ALTER TABLE audit
ADD CONSTRAINT audit_action_size
CHECK (octet_length(action) BETWEEN 1 AND 512) NOT VALID;
