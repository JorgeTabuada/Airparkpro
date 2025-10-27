import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { User, Upload } from "lucide-react";
import type { UpdatePerfil } from "@shared/schema";

export default function Perfil() {
  const { user, isLoading: isAuthLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    nome: "",
    telefone: "",
    nif: "",
  });

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      toast({
        title: "Não autorizado",
        description: "A redirecionar para login...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, isAuthLoading, toast]);

  useEffect(() => {
    if (user) {
      setFormData({
        nome: user.nome || "",
        telefone: user.telefone || "",
        nif: user.nif || "",
      });
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: async (data: UpdatePerfil) => {
      return await apiRequest("PATCH", "/api/perfil", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Perfil atualizado",
        description: "As suas informações foram guardadas com sucesso.",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Não autorizado",
          description: "A redirecionar para login...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erro ao atualizar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate NIF format
    if (!formData.nif.match(/^PT\d{9}$/)) {
      toast({
        title: "NIF inválido",
        description: "O NIF deve ter o formato PT seguido de 9 dígitos (ex: PT123456789)",
        variant: "destructive",
      });
      return;
    }

    updateMutation.mutate(formData);
  };

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="max-w-2xl space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">
          Perfil
        </h1>
        <p className="text-muted-foreground">
          Gerencie as suas informações pessoais e dados de conta
        </p>
      </div>

      {/* Profile Picture */}
      <Card className="border-card-border">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            Foto de Perfil
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="relative">
              <img
                src={
                  user?.profileImageUrl || "https://via.placeholder.com/96"
                }
                alt={user?.nome || "Perfil"}
                className="w-24 h-24 rounded-full object-cover"
                data-testid="img-profile"
              />
              <button
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:bg-primary/90 transition-colors"
                data-testid="button-upload-photo"
              >
                <Upload className="w-4 h-4" />
              </button>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                Formatos aceites: JPG, PNG. Tamanho máximo: 2MB
              </p>
              <Button variant="outline" size="sm" data-testid="button-change-photo">
                Alterar Foto
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card className="border-card-border">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            Informações Pessoais
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={user?.email || ""}
                disabled
                className="bg-muted"
                data-testid="input-email"
              />
              <p className="text-xs text-muted-foreground">
                O email não pode ser alterado
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nome">
                Nome Completo <span className="text-destructive">*</span>
              </Label>
              <Input
                id="nome"
                type="text"
                value={formData.nome}
                onChange={(e) =>
                  setFormData({ ...formData, nome: e.target.value })
                }
                placeholder="Nome completo"
                required
                data-testid="input-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">
                Telefone <span className="text-destructive">*</span>
              </Label>
              <Input
                id="telefone"
                type="tel"
                value={formData.telefone}
                onChange={(e) =>
                  setFormData({ ...formData, telefone: e.target.value })
                }
                placeholder="+351 912345678"
                required
                data-testid="input-phone"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="nif">
                NIF (Contribuinte) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="nif"
                type="text"
                value={formData.nif}
                onChange={(e) =>
                  setFormData({ ...formData, nif: e.target.value })
                }
                placeholder="PT123456789"
                required
                pattern="PT\d{9}"
                data-testid="input-nif"
              />
              <p className="text-xs text-muted-foreground">
                Formato: PT seguido de 9 dígitos (ex: PT123456789)
              </p>
            </div>

            <div className="space-y-2">
              <Label>Tipo de Perfil</Label>
              <Input
                value={
                  user?.tipoPerfil === "cliente_particular"
                    ? "Cliente Particular"
                    : user?.tipoPerfil === "utilizador_empresa"
                    ? "Utilizador Empresa"
                    : user?.tipoPerfil === "gestor_empresa"
                    ? "Gestor Empresa"
                    : "Administrador Empresa"
                }
                disabled
                className="bg-muted"
                data-testid="text-profile-type"
              />
            </div>

            <div className="flex gap-3 justify-end pt-4">
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                data-testid="button-save-profile"
              >
                {updateMutation.isPending ? "A guardar..." : "Guardar Alterações"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Account Info */}
      <Card className="border-card-border">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            Informações da Conta
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between py-3 border-b border-border">
            <span className="text-sm text-muted-foreground">
              Data de Registo
            </span>
            <span className="text-sm font-medium">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString("pt-PT")
                : "N/A"}
            </span>
          </div>
          <div className="flex justify-between py-3">
            <span className="text-sm text-muted-foreground">Estado</span>
            <span className="text-sm font-medium">
              <span className="px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                Ativo
              </span>
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
