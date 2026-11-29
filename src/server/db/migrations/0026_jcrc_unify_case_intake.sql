-- Bring earlier unlinked submissions into Cases and keep their originals and attachments.
WITH pending AS MATERIALIZED (
  SELECT report.id AS report_id, gen_random_uuid() AS case_id, report.title, report.body,
    report.source, report.created_at, report.updated_at,
    coalesce(report.submitted_by, report.reviewed_by, (
      SELECT id FROM "users"
      WHERE active AND role IN ('owner', 'clergy')
      ORDER BY id LIMIT 1
    )) AS created_by
  FROM "jcrc_intake_reports" report
  WHERE report.status IN ('new', 'under_review')
  FOR UPDATE OF report
), created AS (
  INSERT INTO "jcrc_cases" (id, title, description, source, report_date, status, created_by, created_at, updated_at)
  SELECT case_id, title, body, source, (created_at AT TIME ZONE 'America/Chicago')::date,
    'new', created_by, created_at, updated_at
  FROM pending WHERE created_by IS NOT NULL
  RETURNING id
)
UPDATE "jcrc_intake_reports" report
SET case_id = created.id, status = 'converted'
FROM pending JOIN created ON created.id = pending.case_id
WHERE report.id = pending.report_id;
