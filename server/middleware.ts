import { Request, Response, NextFunction } from "express";
import { storage } from "./storage";

// Middleware para verificar se o utilizador está autenticado
export function isAuthenticated(req: any, res: Response, next: NextFunction) {
  if (!req.user || !req.user.claims || !req.user.claims.sub) {
    return res.status(401).json({ message: "Não autenticado" });
  }
  next();
}

// Middleware para verificar se o utilizador é admin da MultiPark
export async function isAdminMultipark(req: any, res: Response, next: NextFunction) {
  try {
    if (!req.user || !req.user.claims || !req.user.claims.sub) {
      return res.status(401).json({ message: "Não autenticado" });
    }

    const userId = req.user.claims.sub;
    const user = await storage.getUser(userId);

    if (!user || user.tipoPerfil !== "admin_multipark") {
      return res.status(403).json({
        message: "Acesso negado. Apenas administradores da MultiPark podem aceder."
      });
    }

    // Adicionar user ao request para uso posterior
    req.userProfile = user;
    next();
  } catch (error) {
    console.error("Error in isAdminMultipark middleware:", error);
    return res.status(500).json({ message: "Erro ao verificar permissões" });
  }
}

// Middleware para verificar se o utilizador é admin de empresa
export async function isAdminEmpresa(req: any, res: Response, next: NextFunction) {
  try {
    if (!req.user || !req.user.claims || !req.user.claims.sub) {
      return res.status(401).json({ message: "Não autenticado" });
    }

    const userId = req.user.claims.sub;
    const user = await storage.getUser(userId);

    if (!user || (user.tipoPerfil !== "admin_empresa" && user.tipoPerfil !== "gestor_empresa")) {
      return res.status(403).json({
        message: "Acesso negado. Apenas administradores de empresa podem aceder."
      });
    }

    req.userProfile = user;
    next();
  } catch (error) {
    console.error("Error in isAdminEmpresa middleware:", error);
    return res.status(500).json({ message: "Erro ao verificar permissões" });
  }
}
