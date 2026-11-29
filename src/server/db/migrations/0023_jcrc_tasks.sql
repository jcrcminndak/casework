CREATE TABLE "jcrc_tasks" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "title" text NOT NULL,
  "description" text,
  "assigned_user_id" uuid NOT NULL,
  "created_by" uuid NOT NULL,
  "due_date" date,
  "priority" text DEFAULT 'normal' NOT NULL,
  "case_id" uuid,
  "individual_id" uuid,
  "institution_id" uuid,
  "completed_at" timestamp with time zone,
  "completed_by" uuid,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "jcrc_tasks_assigned_user_id_users_id_fk" FOREIGN KEY ("assigned_user_id") REFERENCES "public"."users"("id"),
  CONSTRAINT "jcrc_tasks_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id"),
  CONSTRAINT "jcrc_tasks_completed_by_users_id_fk" FOREIGN KEY ("completed_by") REFERENCES "public"."users"("id"),
  CONSTRAINT "jcrc_tasks_case_id_jcrc_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."jcrc_cases"("id"),
  CONSTRAINT "jcrc_tasks_individual_id_jcrc_individuals_id_fk" FOREIGN KEY ("individual_id") REFERENCES "public"."jcrc_individuals"("id"),
  CONSTRAINT "jcrc_tasks_institution_id_jcrc_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."jcrc_institutions"("id"),
  CONSTRAINT "jcrc_task_priority" CHECK ("jcrc_tasks"."priority" in ('low', 'normal', 'high')),
  CONSTRAINT "jcrc_task_completion" CHECK (("jcrc_tasks"."completed_at" is null) = ("jcrc_tasks"."completed_by" is null))
);
--> statement-breakpoint
CREATE INDEX "jcrc_task_assigned_user_id_idx" ON "jcrc_tasks" USING btree ("assigned_user_id");
--> statement-breakpoint
CREATE INDEX "jcrc_task_due_date_idx" ON "jcrc_tasks" USING btree ("due_date");
--> statement-breakpoint
CREATE INDEX "jcrc_task_case_id_idx" ON "jcrc_tasks" USING btree ("case_id");
--> statement-breakpoint
CREATE INDEX "jcrc_task_individual_id_idx" ON "jcrc_tasks" USING btree ("individual_id");
--> statement-breakpoint
CREATE INDEX "jcrc_task_institution_id_idx" ON "jcrc_tasks" USING btree ("institution_id");
