import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  timestamp,
  boolean,
  integer,
  decimal,
  index,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const perfilEnum = pgEnum("perfil_type", [
  "cliente_particular",
  "utilizador_empresa",
  "gestor_empresa",
  "admin_empresa",
  "admin_multipark",
]);

export const reservaStatusEnum = pgEnum("reserva_status", [
  "proxima",
  "ativa",
  "concluida",
  "cancelada",
]);

export const pagamentoStatusEnum = pgEnum("pagamento_status", [
  "pendente",
  "pago",
  "parcial",
]);

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table (extended for Airpark Pro)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  // Replit Auth fields
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  // Airpark Pro fields
  nome: varchar("nome", { length: 255 }),
  telefone: varchar("telefone", { length: 20 }),
  nif: varchar("nif", { length: 20 }),
  tipoPerfil: perfilEnum("tipo_perfil").default("cliente_particular").notNull(),
  empresaId: varchar("empresa_id"),
  ativo: boolean("ativo").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Empresas table
export const empresas = pgTable("empresas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nome: varchar("nome", { length: 255 }).notNull(),
  nif: varchar("nif", { length: 20 }).notNull().unique(),
  descontoProMin: integer("desconto_pro_min").default(20).notNull(),
  descontoProMax: integer("desconto_pro_max").default(25).notNull(),
  ativo: boolean("ativo").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Viaturas table
export const viaturas = pgTable("viaturas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  marca: varchar("marca", { length: 100 }).notNull(),
  modelo: varchar("modelo", { length: 100 }).notNull(),
  cor: varchar("cor", { length: 50 }).notNull(),
  matricula: varchar("matricula", { length: 20 }).notNull(),
  fotos: text("fotos").array().notNull().default(sql`ARRAY[]::text[]`),
  ativo: boolean("ativo").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Reservas table
export const reservas = pgTable("reservas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  empresaId: varchar("empresa_id"),
  viaturaId: varchar("viatura_id").notNull(),
  codigo: varchar("codigo", { length: 20 }).notNull().unique(),
  dataIda: timestamp("data_ida", { withTimezone: true }).notNull(),
  dataVolta: timestamp("data_volta", { withTimezone: true }).notNull(),
  lavagem: boolean("lavagem").default(false).notNull(),
  estado: reservaStatusEnum("estado").default("proxima").notNull(),
  precoBase: decimal("preco_base", { precision: 10, scale: 2 }).notNull(),
  descontoAplicadoPct: integer("desconto_aplicado_pct").default(0).notNull(),
  precoFinal: decimal("preco_final", { precision: 10, scale: 2 }).notNull(),
  observacoes: text("observacoes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Pagamentos table
export const pagamentos = pgTable("pagamentos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reservaId: varchar("reserva_id").notNull(),
  status: pagamentoStatusEnum("status").default("pendente").notNull(),
  valor: decimal("valor", { precision: 10, scale: 2 }).notNull(),
  metodo: varchar("metodo", { length: 50 }),
  dataPagamento: timestamp("data_pagamento", { withTimezone: true }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Audit Log table
export const auditLog = pgTable("audit_log", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  acao: varchar("acao", { length: 100 }).notNull(),
  entidade: varchar("entidade", { length: 50 }).notNull(),
  entidadeId: varchar("entidade_id"),
  detalhes: jsonb("detalhes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  empresa: one(empresas, {
    fields: [users.empresaId],
    references: [empresas.id],
  }),
  viaturas: many(viaturas),
  reservas: many(reservas),
  auditLogs: many(auditLog),
}));

export const empresasRelations = relations(empresas, ({ many }) => ({
  utilizadores: many(users),
  reservas: many(reservas),
}));

export const viaturasRelations = relations(viaturas, ({ one, many }) => ({
  user: one(users, {
    fields: [viaturas.userId],
    references: [users.id],
  }),
  reservas: many(reservas),
}));

export const reservasRelations = relations(reservas, ({ one, many }) => ({
  user: one(users, {
    fields: [reservas.userId],
    references: [users.id],
  }),
  empresa: one(empresas, {
    fields: [reservas.empresaId],
    references: [empresas.id],
  }),
  viatura: one(viaturas, {
    fields: [reservas.viaturaId],
    references: [viaturas.id],
  }),
  pagamentos: many(pagamentos),
}));

export const pagamentosRelations = relations(pagamentos, ({ one }) => ({
  reserva: one(reservas, {
    fields: [pagamentos.reservaId],
    references: [reservas.id],
  }),
}));

export const auditLogRelations = relations(auditLog, ({ one }) => ({
  user: one(users, {
    fields: [auditLog.userId],
    references: [users.id],
  }),
}));

// Types for Replit Auth
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmpresaSchema = createInsertSchema(empresas).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertViaturaSchema = createInsertSchema(viaturas).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  marca: z.string().min(1, "Marca é obrigatória"),
  modelo: z.string().min(1, "Modelo é obrigatório"),
  cor: z.string().min(1, "Cor é obrigatória"),
  matricula: z.string().min(1, "Matrícula é obrigatória"),
  fotos: z.array(z.string()).min(1, "Pelo menos 1 foto é obrigatória"),
});

export const insertReservaSchema = createInsertSchema(reservas).omit({
  id: true,
  codigo: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  dataIda: z.string().or(z.date()),
  dataVolta: z.string().or(z.date()),
});

export const insertPagamentoSchema = createInsertSchema(pagamentos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAuditLogSchema = createInsertSchema(auditLog).omit({
  id: true,
  createdAt: true,
});

// Select types
export type Empresa = typeof empresas.$inferSelect;
export type Viatura = typeof viaturas.$inferSelect;
export type Reserva = typeof reservas.$inferSelect;
export type Pagamento = typeof pagamentos.$inferSelect;
export type AuditLog = typeof auditLog.$inferSelect;

// Insert types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertEmpresa = z.infer<typeof insertEmpresaSchema>;
export type InsertViatura = z.infer<typeof insertViaturaSchema>;
export type InsertReserva = z.infer<typeof insertReservaSchema>;
export type InsertPagamento = z.infer<typeof insertPagamentoSchema>;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;

// Update perfil schema
export const updatePerfilSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  telefone: z.string().min(9, "Telefone inválido"),
  nif: z
    .string()
    .regex(/^PT\d{9}$/, "NIF português inválido (formato: PT123456789)"),
  profileImageUrl: z.string().url().optional(),
});

export type UpdatePerfil = z.infer<typeof updatePerfilSchema>;
