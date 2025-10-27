import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, Search } from "lucide-react";
import type { Reserva } from "@shared/schema";
import { format } from "date-fns";
import { ptPT } from "date-fns/locale";

export default function AdminReservas() {
  const { user, isLoading: isAuthLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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

  const { data: reservas, isLoading } = useQuery<Reserva[]>({
    queryKey: ["/api/admin/reservas"],
    enabled: isAuthenticated && user?.tipoPerfil === "admin_multipark",
  });

  const updateEstadoMutation = useMutation({
    mutationFn: async ({ id, estado }: { id: string; estado: string }) => {
      const response = await fetch(`/api/admin/reservas/${id}/estado`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado }),
      });
      if (!response.ok) throw new Error("Failed to update estado");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reservas"] });
      toast({
        title: "Sucesso",
        description: "Estado da reserva atualizado",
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

  const filteredReservas = reservas?.filter((reserva) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = reserva.codigo?.toLowerCase().includes(searchLower);
    const matchesStatus = statusFilter === "all" || reserva.estado === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getEstadoBadge = (estado: string) => {
    const colors = {
      proxima: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      ativa: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      concluida: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
      cancelada: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
    };

    const labels = {
      proxima: "Próxima",
      ativa: "Ativa",
      concluida: "Concluída",
      cancelada: "Cancelada",
    };

    return (
      <Badge className={colors[estado as keyof typeof colors] || ""}>
        {labels[estado as keyof typeof labels] || estado}
      </Badge>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">
          Gestão de Reservas
        </h1>
        <p className="text-muted-foreground">
          Ver e gerir todas as reservas do sistema
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Pesquisar por código..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filtrar por estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os Estados</SelectItem>
            <SelectItem value="proxima">Próxima</SelectItem>
            <SelectItem value="ativa">Ativa</SelectItem>
            <SelectItem value="concluida">Concluída</SelectItem>
            <SelectItem value="cancelada">Cancelada</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Reservas Table */}
      <Card className="border-card-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Reservas ({filteredReservas?.length || 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : !filteredReservas || filteredReservas.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">Nenhuma reserva encontrada</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 text-sm font-semibold">Código</th>
                    <th className="text-left p-3 text-sm font-semibold">Data Ida</th>
                    <th className="text-left p-3 text-sm font-semibold">Data Volta</th>
                    <th className="text-left p-3 text-sm font-semibold">Lavagem</th>
                    <th className="text-left p-3 text-sm font-semibold">Valor</th>
                    <th className="text-left p-3 text-sm font-semibold">Estado</th>
                    <th className="text-right p-3 text-sm font-semibold">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReservas.map((reserva) => (
                    <tr
                      key={reserva.id}
                      className="border-b border-border hover:bg-accent/5 transition-colors"
                    >
                      <td className="p-3">
                        <p className="font-medium">{reserva.codigo}</p>
                      </td>
                      <td className="p-3 text-sm">
                        {format(new Date(reserva.dataIda), "d MMM yyyy HH:mm", {
                          locale: ptPT,
                        })}
                      </td>
                      <td className="p-3 text-sm">
                        {format(new Date(reserva.dataVolta), "d MMM yyyy HH:mm", {
                          locale: ptPT,
                        })}
                      </td>
                      <td className="p-3">
                        {reserva.lavagem ? (
                          <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                            Sim
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400">
                            Não
                          </Badge>
                        )}
                      </td>
                      <td className="p-3">
                        <p className="font-semibold">€{parseFloat(reserva.precoFinal).toFixed(2)}</p>
                        {reserva.descontoAplicadoPct > 0 && (
                          <p className="text-xs text-muted-foreground line-through">
                            €{parseFloat(reserva.precoBase).toFixed(2)}
                          </p>
                        )}
                      </td>
                      <td className="p-3">{getEstadoBadge(reserva.estado)}</td>
                      <td className="p-3 text-right">
                        <Select
                          value={reserva.estado}
                          onValueChange={(value) =>
                            updateEstadoMutation.mutate({ id: reserva.id, estado: value })
                          }
                          disabled={updateEstadoMutation.isPending}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="proxima">Próxima</SelectItem>
                            <SelectItem value="ativa">Ativa</SelectItem>
                            <SelectItem value="concluida">Concluída</SelectItem>
                            <SelectItem value="cancelada">Cancelada</SelectItem>
                          </SelectContent>
                        </Select>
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
