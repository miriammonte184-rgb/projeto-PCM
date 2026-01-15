import type { Express } from "express";
import { createServer, type Server } from "http";
import fs from "fs";
import path from "path";

const STORAGE_FILE = path.resolve(process.cwd(), "server/storage.json");

function readStorage() {
  try {
    if (fs.existsSync(STORAGE_FILE)) {
      const data = fs.readFileSync(STORAGE_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading storage:", err);
  }
  return { savedPlan: "", savedSD4: "" };
}

function writeStorage(data: any) {
  try {
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing storage:", err);
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/data", (req, res) => {
    res.json(readStorage());
  });

  app.post("/api/data", (req, res) => {
    const { savedPlan, savedSD4 } = req.body;
    writeStorage({ savedPlan, savedSD4 });
    res.json({ success: true });
  });

  return httpServer;
}
