import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { isAdminMultipark } from "./middleware";
import { updatePerfilSchema, insertViaturaSchema, insertReservaSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Perfil routes
  app.patch("/api/perfil", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = updatePerfilSchema.parse(req.body);

      const updatedUser = await storage.updateUserProfile(userId, {
        nome: validatedData.nome,
        telefone: validatedData.telefone,
        nif: validatedData.nif,
      });

      // Audit log
      await storage.createAuditLog({
        userId,
        acao: "update_profile",
        entidade: "user",
        entidadeId: userId,
        detalhes: { campos: Object.keys(validatedData) },
      });

      res.json(updatedUser);
    } catch (error: any) {
      console.error("Error updating profile:", error);
      res.status(400).json({ message: error.message || "Failed to update profile" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Viatura routes
  app.get("/api/viaturas", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const viaturas = await storage.getViaturas(userId);
      res.json(viaturas);
    } catch (error) {
      console.error("Error fetching viaturas:", error);
      res.status(500).json({ message: "Failed to fetch viaturas" });
    }
  });

  app.get("/api/viaturas/:id", isAuthenticated, async (req: any, res) => {
    try {
      const viatura = await storage.getViatura(req.params.id);
      if (!viatura) {
        return res.status(404).json({ message: "Viatura not found" });
      }

      // Check ownership
      const userId = req.user.claims.sub;
      if (viatura.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      res.json(viatura);
    } catch (error) {
      console.error("Error fetching viatura:", error);
      res.status(500).json({ message: "Failed to fetch viatura" });
    }
  });

  app.post("/api/viaturas", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      // Check viatura limit
      const count = await storage.countViaturasAtivas(userId);
      if (count >= 10) {
        return res.status(400).json({ message: "Limite máximo de 10 viaturas atingido" });
      }

      const validatedData = insertViaturaSchema.parse(req.body);

      const viatura = await storage.createViatura({
        ...validatedData,
        userId,
      });

      // Audit log
      await storage.createAuditLog({
        userId,
        acao: "create_viatura",
        entidade: "viatura",
        entidadeId: viatura.id,
        detalhes: { matricula: viatura.matricula },
      });

      res.status(201).json(viatura);
    } catch (error: any) {
      console.error("Error creating viatura:", error);
      res.status(400).json({ message: error.message || "Failed to create viatura" });
    }
  });

  app.patch("/api/viaturas/:id", isAuthenticated, async (req: any, res) => {
    try {
      const viatura = await storage.getViatura(req.params.id);
      if (!viatura) {
        return res.status(404).json({ message: "Viatura not found" });
      }

      const userId = req.user.claims.sub;
      if (viatura.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const updatedViatura = await storage.updateViatura(req.params.id, req.body);

      // Audit log
      await storage.createAuditLog({
        userId,
        acao: "update_viatura",
        entidade: "viatura",
        entidadeId: updatedViatura.id,
        detalhes: { campos: Object.keys(req.body) },
      });

      res.json(updatedViatura);
    } catch (error) {
      console.error("Error updating viatura:", error);
      res.status(400).json({ message: "Failed to update viatura" });
    }
  });

  app.delete("/api/viaturas/:id", isAuthenticated, async (req: any, res) => {
    try {
      const viatura = await storage.getViatura(req.params.id);
      if (!viatura) {
        return res.status(404).json({ message: "Viatura not found" });
      }

      const userId = req.user.claims.sub;
      if (viatura.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteViatura(req.params.id);

      // Audit log
      await storage.createAuditLog({
        userId,
        acao: "delete_viatura",
        entidade: "viatura",
        entidadeId: req.params.id,
        detalhes: { matricula: viatura.matricula },
      });

      res.status(204).send();
    } catch (error) {
      console.error("Error deleting viatura:", error);
      res.status(500).json({ message: "Failed to delete viatura" });
    }
  });

  // Reserva routes
  app.get("/api/reservas", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reservas = await storage.getReservas(userId);
      res.json(reservas);
    } catch (error) {
      console.error("Error fetching reservas:", error);
      res.status(500).json({ message: "Failed to fetch reservas" });
    }
  });

  app.get("/api/reservas/ativas", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reservas = await storage.getReservasAtivas(userId);
      res.json(reservas);
    } catch (error) {
      console.error("Error fetching reservas ativas:", error);
      res.status(500).json({ message: "Failed to fetch reservas ativas" });
    }
  });

  app.get("/api/reservas/:id", isAuthenticated, async (req: any, res) => {
    try {
      const reserva = await storage.getReserva(req.params.id);
      if (!reserva) {
        return res.status(404).json({ message: "Reserva not found" });
      }

      const userId = req.user.claims.sub;
      if (reserva.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      res.json(reserva);
    } catch (error) {
      console.error("Error fetching reserva:", error);
      res.status(500).json({ message: "Failed to fetch reserva" });
    }
  });

  app.post("/api/reservas", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      // Parse and validate dates
      const dataIda = new Date(req.body.dataIda);
      const dataVolta = new Date(req.body.dataVolta);

      // Validate dates
      if (dataVolta <= dataIda) {
        return res.status(400).json({ message: "Data de volta deve ser posterior à data de ida" });
      }

      // Calculate price (mockado - €20/dia base + €15 lavagem)
      const dias = Math.ceil(
        (dataVolta.getTime() - dataIda.getTime()) / (1000 * 60 * 60 * 24)
      );
      let precoBase = dias * 20;
      if (req.body.lavagem) {
        precoBase += 15;
      }

      // Apply Airpark Pro discount (20%)
      const descontoAplicadoPct = 20;
      const precoFinal = precoBase * (1 - descontoAplicadoPct / 100);

      const reserva = await storage.createReserva({
        userId,
        empresaId: user?.empresaId || null,
        viaturaId: req.body.viaturaId,
        dataIda,
        dataVolta,
        lavagem: req.body.lavagem || false,
        estado: "proxima",
        precoBase: precoBase.toString(),
        descontoAplicadoPct,
        precoFinal: precoFinal.toString(),
      });

      // Create pagamento
      await storage.createPagamento({
        reservaId: reserva.id,
        status: "pendente",
        valor: precoFinal.toString(),
      });

      // Audit log
      await storage.createAuditLog({
        userId,
        acao: "create_reserva",
        entidade: "reserva",
        entidadeId: reserva.id,
        detalhes: { codigo: reserva.codigo, viaturaId: req.body.viaturaId },
      });

      res.status(201).json(reserva);
    } catch (error: any) {
      console.error("Error creating reserva:", error);
      res.status(400).json({ message: error.message || "Failed to create reserva" });
    }
  });

  // Mock Airpark Central API routes
  app.get("/api/central/me/balance", isAuthenticated, async (req: any, res) => {
    res.json({
      balance: {
        a_pagar: 80.0,
        a_receber: 0.0,
      },
    });
  });

  app.get("/api/central/me/reservas", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const reservas = await storage.getReservas(userId);
    res.json(reservas);
  });

  app.get("/api/central/me/viaturas", isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const viaturas = await storage.getViaturas(userId);
    res.json(viaturas);
  });

  // ============================================
  // ADMIN MULTIPARK ROUTES
  // ============================================

  // Admin Dashboard Stats
  app.get("/api/admin/stats", isAuthenticated, isAdminMultipark, async (req: any, res) => {
    try {
      const stats = await storage.getAdminDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  // Admin - Get all users (clientes)
  app.get("/api/admin/clientes", isAuthenticated, isAdminMultipark, async (req: any, res) => {
    try {
      const users = await storage.getAllUsers();
      // Filter out admin_multipark users from the list
      const clientes = users.filter(u => u.tipoPerfil !== 'admin_multipark');
      res.json(clientes);
    } catch (error) {
      console.error("Error fetching clientes:", error);
      res.status(500).json({ message: "Failed to fetch clientes" });
    }
  });

  // Admin - Get single cliente
  app.get("/api/admin/clientes/:id", isAuthenticated, isAdminMultipark, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "Cliente not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching cliente:", error);
      res.status(500).json({ message: "Failed to fetch cliente" });
    }
  });

  // Admin - Update cliente status
  app.patch("/api/admin/clientes/:id/status", isAuthenticated, isAdminMultipark, async (req: any, res) => {
    try {
      const { ativo } = req.body;
      const user = await storage.updateUserStatus(req.params.id, ativo);

      // Audit log
      await storage.createAuditLog({
        userId: req.userProfile.id,
        acao: ativo ? "activate_user" : "deactivate_user",
        entidade: "user",
        entidadeId: req.params.id,
        detalhes: { ativo },
      });

      res.json(user);
    } catch (error) {
      console.error("Error updating cliente status:", error);
      res.status(500).json({ message: "Failed to update cliente status" });
    }
  });

  // Admin - Get all reservas
  app.get("/api/admin/reservas", isAuthenticated, isAdminMultipark, async (req: any, res) => {
    try {
      const reservas = await storage.getAllReservas();
      res.json(reservas);
    } catch (error) {
      console.error("Error fetching admin reservas:", error);
      res.status(500).json({ message: "Failed to fetch reservas" });
    }
  });

  // Admin - Update reserva estado
  app.patch("/api/admin/reservas/:id/estado", isAuthenticated, isAdminMultipark, async (req: any, res) => {
    try {
      const { estado } = req.body;

      if (!["proxima", "ativa", "concluida", "cancelada"].includes(estado)) {
        return res.status(400).json({ message: "Estado inválido" });
      }

      const reserva = await storage.updateReservaEstado(req.params.id, estado);

      // Audit log
      await storage.createAuditLog({
        userId: req.userProfile.id,
        acao: "update_reserva_estado",
        entidade: "reserva",
        entidadeId: req.params.id,
        detalhes: { novoEstado: estado },
      });

      res.json(reserva);
    } catch (error) {
      console.error("Error updating reserva estado:", error);
      res.status(500).json({ message: "Failed to update reserva estado" });
    }
  });

  // Admin - Get all empresas
  app.get("/api/admin/empresas", isAuthenticated, isAdminMultipark, async (req: any, res) => {
    try {
      const empresas = await storage.getAllEmpresas();
      res.json(empresas);
    } catch (error) {
      console.error("Error fetching empresas:", error);
      res.status(500).json({ message: "Failed to fetch empresas" });
    }
  });

  // Admin - Get all viaturas
  app.get("/api/admin/viaturas", isAuthenticated, isAdminMultipark, async (req: any, res) => {
    try {
      const viaturas = await storage.getAllViaturas();
      res.json(viaturas);
    } catch (error) {
      console.error("Error fetching admin viaturas:", error);
      res.status(500).json({ message: "Failed to fetch viaturas" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
