import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DollarSign,
  Users,
  Calendar,
  Car,
  Building2,
  Clock,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

export default function AdminDashboard() {
  const { user, isLoading: isAuthLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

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

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: isAuthenticated && user?.tipoPerfil === "admin_multipark",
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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">
          Dashboard MultiPark
        </h1>
        <p className="text-muted-foreground">
          Visão geral do sistema de gestão de estacionamento
        </p>
      </div>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Receita Hoje"
          value={stats?.receitaHoje ? `€${stats.receitaHoje}` : "€0.00"}
          icon={DollarSign}
          description="Receita do dia atual"
          isLoading={isStatsLoading}
          testId="stat-receita-hoje"
        />
        <StatCard
          title="Clientes Ativos"
          value={stats?.clientesAtivos || 0}
          icon={Users}
          description="Clientes com acesso ativo"
          isLoading={isStatsLoading}
          testId="stat-clientes-ativos"
        />
        <StatCard
          title="Reservas Ativas"
          value={stats?.reservasAtivas || 0}
          icon={Calendar}
          description="Viaturas no parque agora"
          isLoading={isStatsLoading}
          testId="stat-reservas-ativas"
        />
        <StatCard
          title="Viaturas Registadas"
          value={stats?.viaturasTotal || 0}
          icon={Car}
          description="Total de viaturas ativas"
          isLoading={isStatsLoading}
          testId="stat-viaturas-total"
        />
      </div>

      {/* Secondary Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Próximas Reservas"
          value={stats?.reservasProximas || 0}
          icon={Clock}
          description="Reservas agendadas"
          isLoading={isStatsLoading}
          testId="stat-reservas-proximas"
        />
        <StatCard
          title="Empresas Ativas"
          value={stats?.empresasAtivas || 0}
          icon={Building2}
          description="Empresas cliente"
          isLoading={isStatsLoading}
          testId="stat-empresas-ativas"
        />
        <StatCard
          title="Pagamentos Pendentes"
          value={stats?.pagamentosPendentes || 0}
          icon={AlertCircle}
          description={`Total: €${stats?.totalPendente || "0.00"}`}
          isLoading={isStatsLoading}
          testId="stat-pagamentos-pendentes"
        />
        <StatCard
          title="Taxa de Lavagem"
          value={stats?.taxaLavagem ? `${stats.taxaLavagem}%` : "0%"}
          icon={TrendingUp}
          description="Reservas com lavagem"
          isLoading={isStatsLoading}
          testId="stat-taxa-lavagem"
        />
      </div>

      {/* Revenue Summary Card */}
      <Card className="border-card-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Resumo Financeiro
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isStatsLoading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="h-16 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-lg border border-border">
                <p className="text-sm text-muted-foreground mb-1">
                  Receita Total (Todas as Reservas)
                </p>
                <p className="text-2xl font-bold text-foreground">
                  €{stats?.receitaTotal || "0.00"}
                </p>
              </div>
              <div className="p-4 rounded-lg border border-border">
                <p className="text-sm text-muted-foreground mb-1">
                  Total em Pagamentos Pendentes
                </p>
                <p className="text-2xl font-bold text-orange-600">
                  €{stats?.totalPendente || "0.00"}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="border-card-border">
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="/admin/clientes"
              className="p-4 rounded-lg border border-border hover:bg-accent/5 transition-colors"
            >
              <Users className="w-8 h-8 text-primary mb-2" />
              <h3 className="font-semibold mb-1">Gerir Clientes</h3>
              <p className="text-sm text-muted-foreground">
                Ver e gerir todos os clientes
              </p>
            </a>
            <a
              href="/admin/reservas-admin"
              className="p-4 rounded-lg border border-border hover:bg-accent/5 transition-colors"
            >
              <Calendar className="w-8 h-8 text-primary mb-2" />
              <h3 className="font-semibold mb-1">Gerir Reservas</h3>
              <p className="text-sm text-muted-foreground">
                Ver e gerir todas as reservas
              </p>
            </a>
            <a
              href="/admin/empresas"
              className="p-4 rounded-lg border border-border hover:bg-accent/5 transition-colors"
            >
              <Building2 className="w-8 h-8 text-primary mb-2" />
              <h3 className="font-semibold mb-1">Gerir Empresas</h3>
              <p className="text-sm text-muted-foreground">
                Ver e gerir empresas cliente
              </p>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
