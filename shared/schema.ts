import { pgTable, text, serial, timestamp, date, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const jobApplications = pgTable("job_applications", {
  id: serial("id").primaryKey(),
  companyName: text("company_name").notNull(),
  jobTitle: text("job_title").notNull(),
  jobLocation: text("job_location").notNull(), // remote, on-site, hybrid
  jobLink: text("job_link"),
  applicationDate: date("application_date").notNull(),
  status: text("status", { enum: ["Applied", "Interview", "Offer", "Rejected", "On Hold"] }).notNull().default("Applied"),
  notes: text("notes"),
  salary: text("salary"), // Expected salary or range
  tags: text("tags").array(), // Urgent, Dream Company, Referral, etc.
  isFavorite: boolean("is_favorite").default(false),
  hrContactName: text("hr_contact_name"),
  hrContactEmail: text("hr_contact_email"),
  followUpDate: date("follow_up_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertJobApplicationSchema = createInsertSchema(jobApplications).omit({ 
  id: true, 
  createdAt: true 
});

export type JobApplication = typeof jobApplications.$inferSelect;
export type InsertJobApplication = z.infer<typeof insertJobApplicationSchema>;

export type CreateJobApplicationRequest = InsertJobApplication;
export type UpdateJobApplicationRequest = Partial<InsertJobApplication>;
