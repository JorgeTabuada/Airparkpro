import {
  users,
  empresas,
  viaturas,
  reservas,
  pagamentos,
  auditLog,
  type User,
  type UpsertUser,
  type Empresa,
  type InsertEmpresa,
  type Viatura,
  type InsertViatura,
  type Reserva,
  type InsertReserva,
  type Pagamento,
  type InsertPagamento,
  type InsertAuditLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(
    id: string,
    data: { nome: string; telefone: string; nif: string }
  ): Promise<User>;

  // Empresa operations
  getEmpresa(id: string): Promise<Empresa | undefined>;
  createEmpresa(empresa: InsertEmpresa): Promise<Empresa>;
  getEmpresaByUserId(userId: string): Promise<Empresa | undefined>;

  // Viatura operations
  getViaturas(userId: string): Promise<Viatura[]>;
  getViatura(id: string): Promise<Viatura | undefined>;
  createViatura(viatura: InsertViatura): Promise<Viatura>;
  updateViatura(id: string, viatura: Partial<InsertViatura>): Promise<Viatura>;
  deleteViatura(id: string): Promise<void>;
  countViaturasAtivas(userId: string): Promise<number>;

  // Reserva operations
  getReservas(userId: string): Promise<Reserva[]>;
  getReservasAtivas(userId: string): Promise<Reserva[]>;
  getReserva(id: string): Promise<Reserva | undefined>;
  createReserva(reserva: InsertReserva): Promise<Reserva>;
  updateReserva(id: string, reserva: Partial<InsertReserva>): Promise<Reserva>;
  getDashboardStats(userId: string): Promise<any>;

  // Pagamento operations
  getPagamentosByReserva(reservaId: string): Promise<Pagamento[]>;
  createPagamento(pagamento: InsertPagamento): Promise<Pagamento>;

  // Audit log operations
  createAuditLog(log: InsertAuditLog): Promise<void>;

  // Admin operations
  getAllUsers(): Promise<User[]>;
  getAllReservas(): Promise<Reserva[]>;
  getAllEmpresas(): Promise<Empresa[]>;
  getAllViaturas(): Promise<Viatura[]>;
  getAdminDashboardStats(): Promise<any>;
  updateUserStatus(id: string, ativo: boolean): Promise<User>;
  updateReservaEstado(id: string, estado: string): Promise<Reserva>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(
    id: string,
    data: { nome: string; telefone: string; nif: string }
  ): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        nome: data.nome,
        telefone: data.telefone,
        nif: data.nif,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Empresa operations
  async getEmpresa(id: string): Promise<Empresa | undefined> {
    const [empresa] = await db
      .select()
      .from(empresas)
      .where(eq(empresas.id, id));
    return empresa;
  }

  async createEmpresa(empresaData: InsertEmpresa): Promise<Empresa> {
    const [empresa] = await db
      .insert(empresas)
      .values(empresaData)
      .returning();
    return empresa;
  }

  async getEmpresaByUserId(userId: string): Promise<Empresa | undefined> {
    const user = await this.getUser(userId);
    if (!user?.empresaId) return undefined;
    return this.getEmpresa(user.empresaId);
  }

  // Viatura operations
  async getViaturas(userId: string): Promise<Viatura[]> {
    return await db
      .select()
      .from(viaturas)
      .where(and(eq(viaturas.userId, userId), eq(viaturas.ativo, true)))
      .orderBy(desc(viaturas.createdAt));
  }

  async getViatura(id: string): Promise<Viatura | undefined> {
    const [viatura] = await db
      .select()
      .from(viaturas)
      .where(eq(viaturas.id, id));
    return viatura;
  }

  async createViatura(viaturaData: InsertViatura): Promise<Viatura> {
    const [viatura] = await db
      .insert(viaturas)
      .values(viaturaData)
      .returning();
    return viatura;
  }

  async updateViatura(
    id: string,
    viaturaData: Partial<InsertViatura>
  ): Promise<Viatura> {
    const [viatura] = await db
      .update(viaturas)
      .set({ ...viaturaData, updatedAt: new Date() })
      .where(eq(viaturas.id, id))
      .returning();
    return viatura;
  }

  async deleteViatura(id: string): Promise<void> {
    await db
      .update(viaturas)
      .set({ ativo: false, updatedAt: new Date() })
      .where(eq(viaturas.id, id));
  }

  async countViaturasAtivas(userId: string): Promise<number> {
    const viaturasAtivas = await db
      .select()
      .from(viaturas)
      .where(and(eq(viaturas.userId, userId), eq(viaturas.ativo, true)));
    return viaturasAtivas.length;
  }

  // Reserva operations
  async getReservas(userId: string): Promise<Reserva[]> {
    return await db
      .select()
      .from(reservas)
      .where(eq(reservas.userId, userId))
      .orderBy(desc(reservas.dataIda));
  }

  async getReservasAtivas(userId: string): Promise<Reserva[]> {
    return await db
      .select()
      .from(reservas)
      .where(and(eq(reservas.userId, userId), eq(reservas.estado, "ativa")))
      .orderBy(desc(reservas.dataIda));
  }

  async getReserva(id: string): Promise<Reserva | undefined> {
    const [reserva] = await db
      .select()
      .from(reservas)
      .where(eq(reservas.id, id));
    return reserva;
  }

  async createReserva(reservaData: InsertReserva): Promise<Reserva> {
    // Generate unique codigo
    const codigo = `AP${Date.now().toString().slice(-8)}`;

    const [reserva] = await db
      .insert(reservas)
      .values({
        ...reservaData,
        codigo,
      })
      .returning();
    return reserva;
  }

  async updateReserva(
    id: string,
    reservaData: Partial<InsertReserva>
  ): Promise<Reserva> {
    const [reserva] = await db
      .update(reservas)
      .set({ ...reservaData, updatedAt: new Date() })
      .where(eq(reservas.id, id))
      .returning();
    return reserva;
  }

  async getDashboardStats(userId: string): Promise<any> {
    const allReservas = await this.getReservas(userId);
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const reservasAtivas = allReservas.filter((r) => r.estado === "ativa");
    const proximasMes = allReservas.filter((r) => {
      const dataIda = new Date(r.dataIda);
      return (
        dataIda.getMonth() === thisMonth &&
        dataIda.getFullYear() === thisYear &&
        (r.estado === "proxima" || r.estado === "ativa")
      );
    });

    const totalPagar = proximasMes.reduce(
      (sum, r) => sum + parseFloat(r.precoFinal),
      0
    );

    const viaturasAtivas = await this.countViaturasAtivas(userId);

    return {
      reservasAtivas: reservasAtivas.length,
      proximasMes: proximasMes.length,
      totalPagar: totalPagar.toFixed(2),
      viaturasAtivas,
    };
  }

  // Pagamento operations
  async getPagamentosByReserva(reservaId: string): Promise<Pagamento[]> {
    return await db
      .select()
      .from(pagamentos)
      .where(eq(pagamentos.reservaId, reservaId));
  }

  async createPagamento(pagamentoData: InsertPagamento): Promise<Pagamento> {
    const [pagamento] = await db
      .insert(pagamentos)
      .values(pagamentoData)
      .returning();
    return pagamento;
  }

  // Audit log operations
  async createAuditLog(logData: InsertAuditLog): Promise<void> {
    await db.insert(auditLog).values(logData);
  }

  // Admin operations
  async getAllUsers(): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt));
  }

  async getAllReservas(): Promise<Reserva[]> {
    return await db
      .select()
      .from(reservas)
      .orderBy(desc(reservas.createdAt));
  }

  async getAllEmpresas(): Promise<Empresa[]> {
    return await db
      .select()
      .from(empresas)
      .where(eq(empresas.ativo, true))
      .orderBy(desc(empresas.createdAt));
  }

  async getAllViaturas(): Promise<Viatura[]> {
    return await db
      .select()
      .from(viaturas)
      .where(eq(viaturas.ativo, true))
      .orderBy(desc(viaturas.createdAt));
  }

  async getAdminDashboardStats(): Promise<any> {
    const allUsers = await this.getAllUsers();
    const allReservas = await this.getAllReservas();
    const allEmpresas = await this.getAllEmpresas();
    const allViaturas = await this.getAllViaturas();
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Filtros
    const clientesAtivos = allUsers.filter(u => u.ativo && u.tipoPerfil !== 'admin_multipark');
    const reservasAtivas = allReservas.filter(r => r.estado === 'ativa');
    const reservasProximas = allReservas.filter(r => r.estado === 'proxima');
    const reservasHoje = allReservas.filter(r => {
      const dataIda = new Date(r.dataIda);
      return dataIda >= todayStart && dataIda < new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    });

    // Receita
    const receitaTotal = allReservas
      .filter(r => r.estado === 'concluida' || r.estado === 'ativa')
      .reduce((sum, r) => sum + parseFloat(r.precoFinal), 0);

    const receitaHoje = reservasHoje
      .reduce((sum, r) => sum + parseFloat(r.precoFinal), 0);

    // Pagamentos pendentes
    const pagamentosPendentes = await db
      .select()
      .from(pagamentos)
      .where(eq(pagamentos.status, 'pendente'));

    const totalPendente = pagamentosPendentes.reduce(
      (sum, p) => sum + parseFloat(p.valor),
      0
    );

    // Taxa de lavagem
    const reservasComLavagem = allReservas.filter(r => r.lavagem).length;
    const taxaLavagem = allReservas.length > 0
      ? ((reservasComLavagem / allReservas.length) * 100).toFixed(1)
      : '0.0';

    return {
      clientesAtivos: clientesAtivos.length,
      empresasAtivas: allEmpresas.length,
      viaturasTotal: allViaturas.length,
      reservasAtivas: reservasAtivas.length,
      reservasProximas: reservasProximas.length,
      reservasHoje: reservasHoje.length,
      receitaTotal: receitaTotal.toFixed(2),
      receitaHoje: receitaHoje.toFixed(2),
      pagamentosPendentes: pagamentosPendentes.length,
      totalPendente: totalPendente.toFixed(2),
      taxaLavagem,
    };
  }

  async updateUserStatus(id: string, ativo: boolean): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ativo, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateReservaEstado(id: string, estado: string): Promise<Reserva> {
    const [reserva] = await db
      .update(reservas)
      .set({ estado: estado as any, updatedAt: new Date() })
      .where(eq(reservas.id, id))
      .returning();
    return reserva;
  }
}

export const storage = new DatabaseStorage();
