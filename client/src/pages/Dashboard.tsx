import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { StatCard } from "@/components/dashboard/StatCard";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Car,
  DollarSign,
  Clock,
  Plus,
  AlertCircle,
} from "lucide-react";
import { Link } from "wouter";
import type { Reserva, Viatura } from "@shared/schema";
import { format } from "date-fns";
import { ptPT } from "date-fns/locale";

export default function Dashboard() {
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
  }, [isAuthenticated, isAuthLoading, toast]);

  const { data: stats, isLoading: isStatsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    enabled: isAuthenticated,
  });

  const { data: reservasAtivas, isLoading: isReservasLoading } = useQuery<
    Reserva[]
  >({
    queryKey: ["/api/reservas", "ativas"],
    enabled: isAuthenticated,
  });

  const { data: viaturas, isLoading: isViaturasLoading } = useQuery<Viatura[]>(
    {
      queryKey: ["/api/viaturas"],
      enabled: isAuthenticated,
    }
  );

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
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">
          Bem-vindo, {user?.nome || user?.firstName}!
        </h1>
        <p className="text-muted-foreground">
          Veja o resumo da sua conta e gerencie as suas reservas
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Reservas Ativas"
          value={stats?.reservasAtivas || 0}
          icon={Calendar}
          isLoading={isStatsLoading}
          testId="stat-reservas-ativas"
        />
        <StatCard
          title="Próximas (Este Mês)"
          value={stats?.proximasMes || 0}
          icon={Clock}
          isLoading={isStatsLoading}
          testId="stat-proximas-mes"
        />
        <StatCard
          title="Total a Pagar"
          value={
            stats?.totalPagar
              ? `€${parseFloat(stats.totalPagar).toFixed(2)}`
              : "€0.00"
          }
          icon={DollarSign}
          description="Com desconto Airpark Pro aplicado"
          isLoading={isStatsLoading}
          testId="stat-total-pagar"
        />
        <StatCard
          title="Viaturas Ligadas"
          value={stats?.viaturasAtivas || 0}
          icon={Car}
          description={`Máximo: 10 viaturas`}
          isLoading={isStatsLoading}
          testId="stat-viaturas"
        />
      </div>

      {/* Perfil incompleto warning */}
      {!user?.nome || !user?.telefone || !user?.nif ? (
        <Card className="border-l-4 border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/20">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 mt-0.5" />
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-yellow-900 dark:text-yellow-100 mb-1">
                  Complete o seu perfil
                </h3>
                <p className="text-sm text-yellow-800 dark:text-yellow-200 mb-3">
                  Adicione informações importantes como nome, telefone e NIF
                  para continuar a utilizar todos os serviços.
                </p>
                <Button size="sm" variant="outline" asChild>
                  <Link href="/perfil">
                    <a data-testid="button-complete-profile">
                      Completar Perfil
                    </a>
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Reservas Ativas */}
      <Card className="border-card-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold">
            Reservas Ativas
          </CardTitle>
          <Button size="sm" asChild data-testid="button-new-reservation">
            <Link href="/reservas/nova">
              <a className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Nova Reserva
              </a>
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {isReservasLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : !reservasAtivas || reservasAtivas.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="Nenhuma reserva ativa"
              description="Ainda não tem reservas ativas. Crie a sua primeira reserva para começar."
              actionLabel="Criar Reserva"
              onAction={() => (window.location.href = "/reservas/nova")}
              testId="empty-reservas-ativas"
            />
          ) : (
            <div className="space-y-3">
              {reservasAtivas.slice(0, 5).map((reserva) => (
                <div
                  key={reserva.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/5 transition-colors"
                  data-testid={`reserva-${reserva.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-medium text-foreground">
                        {reserva.codigo}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        Ativa
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(reserva.dataIda), "d MMM yyyy HH:mm", {
                        locale: ptPT,
                      })}{" "}
                      →{" "}
                      {format(
                        new Date(reserva.dataVolta),
                        "d MMM yyyy HH:mm",
                        { locale: ptPT }
                      )}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground">
                      €{parseFloat(reserva.precoFinal).toFixed(2)}
                    </p>
                    {reserva.descontoAplicadoPct > 0 && (
                      <p className="text-xs text-muted-foreground line-through">
                        €{parseFloat(reserva.precoBase).toFixed(2)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          {reservasAtivas && reservasAtivas.length > 5 && (
            <div className="mt-4 text-center">
              <Button variant="outline" size="sm" asChild>
                <Link href="/reservas">
                  <a data-testid="button-view-all-reservations">Ver Todas as Reservas</a>
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Viaturas */}
      <Card className="border-card-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-semibold">
            Minhas Viaturas
          </CardTitle>
          <Button size="sm" asChild data-testid="button-add-vehicle">
            <Link href="/viaturas">
              <a className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Adicionar Viatura
              </a>
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {isViaturasLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : !viaturas || viaturas.length === 0 ? (
            <EmptyState
              icon={Car}
              title="Nenhuma viatura registada"
              description="Adicione viaturas para poder criar reservas de estacionamento."
              actionLabel="Adicionar Viatura"
              onAction={() => (window.location.href = "/viaturas")}
              testId="empty-viaturas"
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {viaturas.slice(0, 6).map((viatura) => (
                <div
                  key={viatura.id}
                  className="p-4 rounded-lg border border-border hover:shadow-md transition-shadow"
                  data-testid={`viatura-${viatura.id}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                      <Car className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground truncate">
                        {viatura.marca} {viatura.modelo}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {viatura.matricula}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {viatura.cor}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {viaturas && viaturas.length > 6 && (
            <div className="mt-4 text-center">
              <Button variant="outline" size="sm" asChild>
                <Link href="/viaturas">
                  <a data-testid="button-view-all-vehicles">Ver Todas as Viaturas</a>
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
