import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Users, Search, CheckCircle, XCircle } from "lucide-react";
import type { User } from "@shared/schema";

export default function AdminClientes() {
  const { user, isLoading: isAuthLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");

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

    if (!isAuthLoading && isAuthenticated && user?.tipoPerfil !== "admin_multipark") {
      toast({
        title: "Acesso negado",
        description: "Apenas administradores da MultiPark podem aceder",
        variant: "destructive",
      });
    }
  }, [isAuthenticated, isAuthLoading, user, toast]);

  const { data: clientes, isLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/clientes"],
    enabled: isAuthenticated && user?.tipoPerfil === "admin_multipark",
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, ativo }: { id: string; ativo: boolean }) => {
      const response = await fetch(`/api/admin/clientes/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ativo }),
      });
      if (!response.ok) throw new Error("Failed to update status");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/clientes"] });
      toast({
        title: "Sucesso",
        description: "Estado do cliente atualizado",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Falha ao atualizar estado",
        variant: "destructive",
      });
    },
  });

  if (isAuthLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || user?.tipoPerfil !== "admin_multipark") {
    return null;
  }

  const filteredClientes = clientes?.filter((cliente) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      cliente.nome?.toLowerCase().includes(searchLower) ||
      cliente.email?.toLowerCase().includes(searchLower) ||
      cliente.nif?.toLowerCase().includes(searchLower)
    );
  });

  const getPerfilBadge = (perfil: string) => {
    const colors = {
      cliente_particular: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      utilizador_empresa: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      gestor_empresa: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
      admin_empresa: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    };

    const labels = {
      cliente_particular: "Cliente Particular",
      utilizador_empresa: "Utilizador Empresa",
      gestor_empresa: "Gestor Empresa",
      admin_empresa: "Admin Empresa",
    };

    return (
      <Badge className={colors[perfil as keyof typeof colors] || ""}>
        {labels[perfil as keyof typeof labels] || perfil}
      </Badge>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">
          Gestão de Clientes
        </h1>
        <p className="text-muted-foreground">
          Ver e gerir todos os clientes do sistema
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Pesquisar por nome, email ou NIF..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Clientes Table */}
      <Card className="border-card-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Clientes ({filteredClientes?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : !filteredClientes || filteredClientes.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Nenhum cliente encontrado</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 text-sm font-semibold">Nome</th>
                    <th className="text-left p-3 text-sm font-semibold">Email</th>
                    <th className="text-left p-3 text-sm font-semibold">NIF</th>
                    <th className="text-left p-3 text-sm font-semibold">Tipo</th>
                    <th className="text-left p-3 text-sm font-semibold">Estado</th>
                    <th className="text-right p-3 text-sm font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClientes.map((cliente) => (
                    <tr
                      key={cliente.id}
                      className="border-b border-border hover:bg-accent/5 transition-colors"
                    >
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={cliente.profileImageUrl || "https://via.placeholder.com/40"}
                            alt={cliente.nome || "Cliente"}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <p className="font-medium">
                              {cliente.nome || `${cliente.firstName} ${cliente.lastName}`}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {cliente.telefone || "N/A"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 text-sm">{cliente.email}</td>
                      <td className="p-3 text-sm">{cliente.nif || "N/A"}</td>
                      <td className="p-3">{getPerfilBadge(cliente.tipoPerfil)}</td>
                      <td className="p-3">
                        {cliente.ativo ? (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Ativo
                          </Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                            <XCircle className="w-3 h-3 mr-1" />
                            Inativo
                          </Badge>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <Button
                          size="sm"
                          variant={cliente.ativo ? "destructive" : "default"}
                          onClick={() =>
                            updateStatusMutation.mutate({
                              id: cliente.id,
                              ativo: !cliente.ativo,
                            })
                          }
                          disabled={updateStatusMutation.isPending}
                        >
                          {cliente.ativo ? "Desativar" : "Ativar"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
