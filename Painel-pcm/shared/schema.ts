import { pgTable, text, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// We are not using a DB, but we define the schema for type consistency in the frontend
export const productionData = pgTable("production_data", {
  id: serial("id").primaryKey(),
  pedido: text("pedido"),
  op: text("op"),
  entregaProgramada: text("entrega_programada"),
  entrega: text("entrega"),
  cliente: text("cliente"),
  codProduto: text("cod_produto"),
  setor: text("setor"),
  descricao: text("descricao"),
  observacao: text("observacao"),
  quantidade: text("quantidade"),
});

export const insertProductionSchema = createInsertSchema(productionData);
export type InsertProduction = z.infer<typeof insertProductionSchema>;
export type ProductionRow = typeof productionData.$inferSelect;

export interface ProcessedData {
  rows: ProductionRow[];
  totalOps: number;
}
