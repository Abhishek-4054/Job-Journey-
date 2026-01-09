import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.applications.list.path, async (req, res) => {
    const apps = await storage.getApplications();
    res.json(apps);
  });

  app.get(api.applications.get.path, async (req, res) => {
    const application = await storage.getApplication(Number(req.params.id));
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(application);
  });

  app.post(api.applications.create.path, async (req, res) => {
    try {
      const input = api.applications.create.input.parse(req.body);
      const application = await storage.createApplication(input);
      res.status(201).json(application);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.applications.update.path, async (req, res) => {
    try {
      const input = api.applications.update.input.parse(req.body);
      const application = await storage.updateApplication(Number(req.params.id), input);
      if (!application) {
        return res.status(404).json({ message: 'Application not found' });
      }
      res.json(application);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.applications.delete.path, async (req, res) => {
    await storage.deleteApplication(Number(req.params.id));
    res.status(204).send();
  });

  // Seed data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getApplications();
  if (existing.length === 0) {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    const lastWeek = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];

    await storage.createApplication({
      companyName: "Google",
      jobTitle: "Senior Software Engineer",
      jobLocation: "Remote",
      jobLink: "https://careers.google.com",
      applicationDate: today,
      status: "Applied",
      salary: "$180k - $220k",
      tags: ["Dream Company", "High Priority"],
      isFavorite: true,
      hrContactName: "John Doe",
      hrContactEmail: "john.doe@google.com",
      notes: "Preparation: focus on distributed systems.",
    });

    await storage.createApplication({
      companyName: "Vercel",
      jobTitle: "Frontend Developer",
      jobLocation: "Remote",
      jobLink: "https://vercel.com/careers",
      applicationDate: yesterday,
      status: "Interview",
      salary: "$150k - $170k",
      tags: ["Referral", "Urgent"],
      hrContactName: "Jane Smith",
      notes: "Next step: Technical interview with the team.",
    });

    await storage.createApplication({
      companyName: "Amazon",
      jobTitle: "Cloud Architect",
      jobLocation: "On-site",
      applicationDate: lastWeek,
      status: "Offer",
      salary: "$200k+",
      tags: ["Offer Received"],
      notes: "Great benefits package.",
    });
  }
}
