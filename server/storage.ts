import { db } from "./db";
import {
  jobApplications,
  type CreateJobApplicationRequest,
  type UpdateJobApplicationRequest,
  type JobApplication
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getApplications(): Promise<JobApplication[]>;
  getApplication(id: number): Promise<JobApplication | undefined>;
  createApplication(app: CreateJobApplicationRequest): Promise<JobApplication>;
  updateApplication(id: number, updates: UpdateJobApplicationRequest): Promise<JobApplication>;
  deleteApplication(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getApplications(): Promise<JobApplication[]> {
    return await db.select().from(jobApplications).orderBy(desc(jobApplications.applicationDate));
  }

  async getApplication(id: number): Promise<JobApplication | undefined> {
    const [app] = await db.select().from(jobApplications).where(eq(jobApplications.id, id));
    return app;
  }

  async createApplication(app: CreateJobApplicationRequest): Promise<JobApplication> {
    const [newApp] = await db.insert(jobApplications).values(app).returning();
    return newApp;
  }

  async updateApplication(id: number, updates: UpdateJobApplicationRequest): Promise<JobApplication> {
    const [updated] = await db.update(jobApplications)
      .set(updates)
      .where(eq(jobApplications.id, id))
      .returning();
    return updated;
  }

  async deleteApplication(id: number): Promise<void> {
    await db.delete(jobApplications).where(eq(jobApplications.id, id));
  }
}

export const storage = new DatabaseStorage();
