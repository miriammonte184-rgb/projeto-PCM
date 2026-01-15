import { type ProductionRow } from "@shared/schema";

export interface IStorage {
  // No persistent storage needed for this app, but interface kept for consistency
  healthCheck(): Promise<boolean>;
}

export class MemStorage implements IStorage {
  constructor() {}

  async healthCheck(): Promise<boolean> {
    return true;
  }
}

export const storage = new MemStorage();
