CREATE TABLE "jcrc_intake_reports" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "title" text NOT NULL,
  "body" text NOT NULL,
  "reporter_name" text,
  "reporter_email" text,
  "reporter_phone" text,
  "source" text DEFAULT 'staff' NOT NULL,
  "status" text DEFAULT 'new' NOT NULL,
  "submitted_by" uuid,
  "case_id" uuid,
  "reviewed_by" uuid,
  "reviewed_at" timestamp with time zone,
  "review_notes" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "jcrc_intake_reports_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id"),
  CONSTRAINT "jcrc_intake_reports_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id"),
  CONSTRAINT "jcrc_intake_reports_case_id_jcrc_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."jcrc_cases"("id"),
  CONSTRAINT "jcrc_intake_status" CHECK ("jcrc_intake_reports"."status" in ('new', 'under_review', 'converted', 'linked', 'archived')),
  CONSTRAINT "jcrc_intake_case_link" CHECK (("jcrc_intake_reports"."status" in ('converted', 'linked')) = ("jcrc_intake_reports"."case_id" is not null))
);
--> statement-breakpoint
CREATE INDEX "jcrc_intake_status_idx" ON "jcrc_intake_reports" USING btree ("status");
--> statement-breakpoint
CREATE INDEX "jcrc_intake_case_idx" ON "jcrc_intake_reports" USING btree ("case_id");
--> statement-breakpoint
CREATE INDEX "jcrc_intake_created_idx" ON "jcrc_intake_reports" USING btree ("created_at");
