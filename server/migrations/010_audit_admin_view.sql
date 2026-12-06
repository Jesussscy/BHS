CREATE OR REPLACE VIEW audit_admin_view
WITH (security_barrier=true)
AS
SELECT a.id,a.action,a.user_id AS actor_id,a.record_id,a.created_at
FROM audit a;
