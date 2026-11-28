CREATE TYPE "public"."jcrc_case_status" AS ENUM('new', 'active', 'closed');--> statement-breakpoint
CREATE TABLE "jcrc_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"author_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"body" text NOT NULL,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "jcrc_activity_cases" (
	"activity_id" uuid NOT NULL,
	"case_id" uuid NOT NULL,
	CONSTRAINT "jcrc_activity_cases_activity_id_case_id_pk" PRIMARY KEY("activity_id","case_id")
);
--> statement-breakpoint
CREATE TABLE "jcrc_activity_individuals" (
	"activity_id" uuid NOT NULL,
	"individual_id" uuid NOT NULL,
	CONSTRAINT "jcrc_activity_individuals_activity_id_individual_id_pk" PRIMARY KEY("activity_id","individual_id")
);
--> statement-breakpoint
CREATE TABLE "jcrc_activity_institutions" (
	"activity_id" uuid NOT NULL,
	"institution_id" uuid NOT NULL,
	CONSTRAINT "jcrc_activity_institutions_activity_id_institution_id_pk" PRIMARY KEY("activity_id","institution_id")
);
--> statement-breakpoint
CREATE TABLE "jcrc_affiliations" (
	"individual_id" uuid NOT NULL,
	"institution_id" uuid NOT NULL,
	"role" text,
	CONSTRAINT "jcrc_affiliations_individual_id_institution_id_pk" PRIMARY KEY("individual_id","institution_id")
);
--> statement-breakpoint
CREATE TABLE "jcrc_case_individuals" (
	"case_id" uuid NOT NULL,
	"individual_id" uuid NOT NULL,
	"role" text DEFAULT 'associated' NOT NULL,
	CONSTRAINT "jcrc_case_individuals_case_id_individual_id_role_pk" PRIMARY KEY("case_id","individual_id","role")
);
--> statement-breakpoint
CREATE TABLE "jcrc_case_institutions" (
	"case_id" uuid NOT NULL,
	"institution_id" uuid NOT NULL,
	CONSTRAINT "jcrc_case_institutions_case_id_institution_id_pk" PRIMARY KEY("case_id","institution_id")
);
--> statement-breakpoint
CREATE TABLE "jcrc_cases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"category" text,
	"priority" text,
	"location" text,
	"source" text,
	"incident_date" date,
	"report_date" date,
	"status" "jcrc_case_status" DEFAULT 'new' NOT NULL,
	"lead_user_id" uuid,
	"created_by" uuid NOT NULL,
	"resolution" text,
	"closed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jcrc_case_assignment" CHECK (("jcrc_cases"."status" = 'new' AND "jcrc_cases"."lead_user_id" IS NULL) OR ("jcrc_cases"."status" = 'active' AND "jcrc_cases"."lead_user_id" IS NOT NULL) OR "jcrc_cases"."status" = 'closed'),
	CONSTRAINT "jcrc_case_closed" CHECK (("jcrc_cases"."status" = 'closed') = ("jcrc_cases"."closed_at" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "jcrc_collaborators" (
	"case_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	CONSTRAINT "jcrc_collaborators_case_id_user_id_pk" PRIMARY KEY("case_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "jcrc_individuals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"email" text,
	"phone" text,
	"position" text,
	"salesforce_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jcrc_individuals_salesforce_id_unique" UNIQUE("salesforce_id")
);
--> statement-breakpoint
CREATE TABLE "jcrc_institutions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"type" text,
	"location" text,
	"parent_id" uuid,
	"salesforce_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "jcrc_institutions_salesforce_id_unique" UNIQUE("salesforce_id"),
	CONSTRAINT "jcrc_institution_not_self" CHECK ("jcrc_institutions"."parent_id" <> "jcrc_institutions"."id")
);
--> statement-breakpoint
ALTER TABLE "jcrc_activities" ADD CONSTRAINT "jcrc_activities_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_activity_cases" ADD CONSTRAINT "jcrc_activity_cases_activity_id_jcrc_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."jcrc_activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_activity_cases" ADD CONSTRAINT "jcrc_activity_cases_case_id_jcrc_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."jcrc_cases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_activity_individuals" ADD CONSTRAINT "jcrc_activity_individuals_activity_id_jcrc_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."jcrc_activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_activity_individuals" ADD CONSTRAINT "jcrc_activity_individuals_individual_id_jcrc_individuals_id_fk" FOREIGN KEY ("individual_id") REFERENCES "public"."jcrc_individuals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_activity_institutions" ADD CONSTRAINT "jcrc_activity_institutions_activity_id_jcrc_activities_id_fk" FOREIGN KEY ("activity_id") REFERENCES "public"."jcrc_activities"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_activity_institutions" ADD CONSTRAINT "jcrc_activity_institutions_institution_id_jcrc_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."jcrc_institutions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_affiliations" ADD CONSTRAINT "jcrc_affiliations_individual_id_jcrc_individuals_id_fk" FOREIGN KEY ("individual_id") REFERENCES "public"."jcrc_individuals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_affiliations" ADD CONSTRAINT "jcrc_affiliations_institution_id_jcrc_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."jcrc_institutions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_case_individuals" ADD CONSTRAINT "jcrc_case_individuals_case_id_jcrc_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."jcrc_cases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_case_individuals" ADD CONSTRAINT "jcrc_case_individuals_individual_id_jcrc_individuals_id_fk" FOREIGN KEY ("individual_id") REFERENCES "public"."jcrc_individuals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_case_institutions" ADD CONSTRAINT "jcrc_case_institutions_case_id_jcrc_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."jcrc_cases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_case_institutions" ADD CONSTRAINT "jcrc_case_institutions_institution_id_jcrc_institutions_id_fk" FOREIGN KEY ("institution_id") REFERENCES "public"."jcrc_institutions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_cases" ADD CONSTRAINT "jcrc_cases_lead_user_id_users_id_fk" FOREIGN KEY ("lead_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_cases" ADD CONSTRAINT "jcrc_cases_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_collaborators" ADD CONSTRAINT "jcrc_collaborators_case_id_jcrc_cases_id_fk" FOREIGN KEY ("case_id") REFERENCES "public"."jcrc_cases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_collaborators" ADD CONSTRAINT "jcrc_collaborators_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jcrc_institutions" ADD CONSTRAINT "jcrc_institutions_parent_id_jcrc_institutions_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."jcrc_institutions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "jcrc_activity_case_idx" ON "jcrc_activity_cases" USING btree ("case_id");--> statement-breakpoint
CREATE INDEX "jcrc_activity_individual_idx" ON "jcrc_activity_individuals" USING btree ("individual_id");--> statement-breakpoint
CREATE INDEX "jcrc_activity_institution_idx" ON "jcrc_activity_institutions" USING btree ("institution_id");--> statement-breakpoint
CREATE INDEX "jcrc_case_individual_idx" ON "jcrc_case_individuals" USING btree ("individual_id");--> statement-breakpoint
CREATE INDEX "jcrc_case_institution_idx" ON "jcrc_case_institutions" USING btree ("institution_id");--> statement-breakpoint
CREATE INDEX "jcrc_case_status_idx" ON "jcrc_cases" USING btree ("status");--> statement-breakpoint
CREATE INDEX "jcrc_case_lead_idx" ON "jcrc_cases" USING btree ("lead_user_id");