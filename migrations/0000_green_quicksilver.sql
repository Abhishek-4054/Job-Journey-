CREATE TABLE "job_applications" (
	"id" serial PRIMARY KEY NOT NULL,
	"company_name" text NOT NULL,
	"job_title" text NOT NULL,
	"job_location" text NOT NULL,
	"job_link" text,
	"application_date" date NOT NULL,
	"status" text DEFAULT 'Applied' NOT NULL,
	"notes" text,
	"salary" text,
	"tags" text[],
	"is_favorite" boolean DEFAULT false,
	"hr_contact_name" text,
	"hr_contact_email" text,
	"follow_up_date" date,
	"created_at" timestamp DEFAULT now()
);
