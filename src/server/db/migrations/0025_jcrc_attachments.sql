CREATE TABLE "jcrc_attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"case_id" uuid,
	"report_id" uuid,
	"filename" text NOT NULL,
	"preview_type" text,
	"description" text,
	"content" "bytea" NOT NULL,
	"uploaded_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jcrc_attachment_parent" CHECK (num_nonnulls("jcrc_attachments"."case_id", "jcrc_attachments"."report_id") = 1),
	CONSTRAINT "jcrc_attachment_size" CHECK (octet_length("jcrc_attachments"."content") between 1 and 4194304)
);
--> statement-breakpoint
ALTER TABLE "jcrc_attachments" ADD CONSTRAINT "jcrc_attachments_case_id_jcrc_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."jcrc_cases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_attachments" ADD CONSTRAINT "jcrc_attachments_report_id_jcrc_intake_reports_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."jcrc_intake_reports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_attachments" ADD CONSTRAINT "jcrc_attachments_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "jcrc_attachment_case_idx" ON "jcrc_attachments" USING btree ("case_id");--> statement-breakpoint
CREATE INDEX "jcrc_attachment_report_idx" ON "jcrc_attachments" USING btree ("report_id");