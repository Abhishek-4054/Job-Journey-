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
    const app = await storage.getApplication(Number(req.params.id));
    if (!app) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(app);
  });

  app.post(api.applications.create.path, async (req, res) => {
    try {
      const input = api.applications.create.input.parse(req.body);
      const app = await storage.createApplication(input);
      res.status(201).json(app);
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
      const app = await storage.updateApplication(Number(req.params.id), input);
      if (!app) {
        return res.status(404).json({ message: 'Application not found' });
      }
      res.json(app);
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
      companyName: "Tech Corp",
      jobTitle: "Senior Frontend Engineer",
      jobLocation: "Remote",
      jobLink: "https://techcorp.com/careers/123",
      applicationDate: today,
      status: "Applied",
      notes: "Referral from Sarah. Looks like a great culture.",
    });

    await storage.createApplication({
      companyName: "Startup Inc",
      jobTitle: "Full Stack Developer",
      jobLocation: "Hybrid",
      applicationDate: yesterday,
      status: "Interview",
      notes: "HR Screen scheduled for Friday. Prepare system design questions.",
    });

    await storage.createApplication({
      companyName: "Big Enterprise",
      jobTitle: "Software Architect",
      jobLocation: "On-site",
      applicationDate: lastWeek,
      status: "Rejected",
      notes: "They were looking for more Java experience.",
    });
  }
}
