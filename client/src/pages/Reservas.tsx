import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Plus } from "lucide-react";
import { Link } from "wouter";
import type { Reserva } from "@shared/schema";
import { format } from "date-fns";
import { ptPT } from "date-fns/locale";

export default function Reservas() {
  const { isLoading: isAuthLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("ativas");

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

  const { data: reservas, isLoading } = useQuery<Reserva[]>({
    queryKey: ["/api/reservas"],
    enabled: isAuthenticated,
  });

  const filterReservas = (status: string) => {
    if (!reservas) return [];
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    switch (status) {
      case "ativas":
        return reservas.filter((r) => r.estado === "ativa");
      case "mes":
        return reservas.filter((r) => {
          const dataIda = new Date(r.dataIda);
          return (
            dataIda.getMonth() === thisMonth &&
            dataIda.getFullYear() === thisYear &&
            (r.estado === "proxima" || r.estado === "ativa")
          );
        });
      case "historico":
        return reservas.filter(
          (r) => r.estado === "concluida" || r.estado === "cancelada"
        );
      default:
        return [];
    }
  };

  const getStatusBadge = (estado: string) => {
    const styles = {
      ativa: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
      proxima:
        "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
      concluida:
        "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400",
      cancelada:
        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    };

    const labels = {
      ativa: "Ativa",
      proxima: "Próxima",
      concluida: "Concluída",
      cancelada: "Cancelada",
    };

    return (
      <span
        className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[estado as keyof typeof styles]}`}
      >
        {labels[estado as keyof typeof labels]}
      </span>
    );
  };

  const calculateSummary = (reservasList: Reserva[]) => {
    const total = reservasList.length;
    const totalBruto = reservasList.reduce(
      (sum, r) => sum + parseFloat(r.precoBase),
      0
    );
    const desconto = reservasList.reduce(
      (sum, r) =>
        sum +
        (parseFloat(r.precoBase) - parseFloat(r.precoFinal)),
      0
    );
    const totalFinal = reservasList.reduce(
      (sum, r) => sum + parseFloat(r.precoFinal),
      0
    );

    return { total, totalBruto, desconto, totalFinal };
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

  const reservasAtivas = filterReservas("ativas");
  const reservasMes = filterReservas("mes");
  const reservasHistorico = filterReservas("historico");

  const summaryMes = calculateSummary(reservasMes);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">
            Reservas
          </h1>
          <p className="text-muted-foreground">
            Gerencie todas as suas reservas de estacionamento
          </p>
        </div>
        <Button asChild data-testid="button-new-reservation">
          <Link href="/reservas/nova">
            <a className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Nova Reserva
            </a>
          </Link>
        </Button>
      </div>

      {/* Summary for Current Month */}
      {reservasMes.length > 0 && (
        <Card className="border-card-border bg-accent/5">
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-4">
              Resumo do Mês Atual
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-muted-foreground">Total Reservas</p>
                <p className="text-2xl font-bold">{summaryMes.total}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Valor Bruto</p>
                <p className="text-2xl font-bold">
                  €{summaryMes.totalBruto.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Desconto Airpark Pro
                </p>
                <p className="text-2xl font-bold text-green-600">
                  -€{summaryMes.desconto.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total a Pagar</p>
                <p className="text-2xl font-bold text-primary">
                  €{summaryMes.totalFinal.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3 lg:w-auto">
          <TabsTrigger value="ativas" data-testid="tab-ativas">
            Ativas ({reservasAtivas.length})
          </TabsTrigger>
          <TabsTrigger value="mes" data-testid="tab-mes">
            Este Mês ({reservasMes.length})
          </TabsTrigger>
          <TabsTrigger value="historico" data-testid="tab-historico">
            Histórico ({reservasHistorico.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ativas" className="mt-6">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-32 bg-muted rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : reservasAtivas.length === 0 ? (
            <Card className="border-card-border">
              <CardContent className="p-0">
                <EmptyState
                  icon={Calendar}
                  title="Nenhuma reserva ativa"
                  description="Ainda não tem reservas ativas no momento."
                  actionLabel="Criar Reserva"
                  onAction={() => (window.location.href = "/reservas/nova")}
                  testId="empty-reservas-ativas"
                />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {reservasAtivas.map((reserva) => (
                <Card
                  key={reserva.id}
                  className="border-card-border hover:shadow-md transition-shadow"
                  data-testid={`reserva-${reserva.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span
                            className="text-lg font-semibold"
                            data-testid={`text-codigo-${reserva.id}`}
                          >
                            {reserva.codigo}
                          </span>
                          {getStatusBadge(reserva.estado)}
                          {reserva.lavagem && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                              + Lavagem
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">Ida:</span>{" "}
                            {format(new Date(reserva.dataIda), "PPp", {
                              locale: ptPT,
                            })}
                          </div>
                          <div>
                            <span className="font-medium">Volta:</span>{" "}
                            {format(new Date(reserva.dataVolta), "PPp", {
                              locale: ptPT,
                            })}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary mb-1">
                          €{parseFloat(reserva.precoFinal).toFixed(2)}
                        </p>
                        {reserva.descontoAplicadoPct > 0 && (
                          <div>
                            <p className="text-sm text-muted-foreground line-through">
                              €{parseFloat(reserva.precoBase).toFixed(2)}
                            </p>
                            <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                              -{reserva.descontoAplicadoPct}% desconto
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="mes" className="mt-6">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-32 bg-muted rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : reservasMes.length === 0 ? (
            <Card className="border-card-border">
              <CardContent className="p-0">
                <EmptyState
                  icon={Calendar}
                  title="Sem reservas este mês"
                  description="Não tem reservas agendadas para este mês."
                  testId="empty-reservas-mes"
                />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {reservasMes.map((reserva) => (
                <Card
                  key={reserva.id}
                  className="border-card-border hover:shadow-md transition-shadow"
                  data-testid={`reserva-mes-${reserva.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-lg font-semibold">
                            {reserva.codigo}
                          </span>
                          {getStatusBadge(reserva.estado)}
                          {reserva.lavagem && (
                            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                              + Lavagem
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">Ida:</span>{" "}
                            {format(new Date(reserva.dataIda), "PPp", {
                              locale: ptPT,
                            })}
                          </div>
                          <div>
                            <span className="font-medium">Volta:</span>{" "}
                            {format(new Date(reserva.dataVolta), "PPp", {
                              locale: ptPT,
                            })}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary mb-1">
                          €{parseFloat(reserva.precoFinal).toFixed(2)}
                        </p>
                        {reserva.descontoAplicadoPct > 0 && (
                          <div>
                            <p className="text-sm text-muted-foreground line-through">
                              €{parseFloat(reserva.precoBase).toFixed(2)}
                            </p>
                            <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                              -{reserva.descontoAplicadoPct}% desconto
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="historico" className="mt-6">
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-32 bg-muted rounded-lg animate-pulse"
                />
              ))}
            </div>
          ) : reservasHistorico.length === 0 ? (
            <Card className="border-card-border">
              <CardContent className="p-0">
                <EmptyState
                  icon={Calendar}
                  title="Sem histórico"
                  description="Ainda não tem reservas concluídas ou canceladas."
                  testId="empty-historico"
                />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {reservasHistorico.map((reserva) => (
                <Card
                  key={reserva.id}
                  className="border-card-border opacity-75"
                  data-testid={`reserva-historico-${reserva.id}`}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-lg font-semibold">
                            {reserva.codigo}
                          </span>
                          {getStatusBadge(reserva.estado)}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                          <div>
                            <span className="font-medium">Ida:</span>{" "}
                            {format(new Date(reserva.dataIda), "PPp", {
                              locale: ptPT,
                            })}
                          </div>
                          <div>
                            <span className="font-medium">Volta:</span>{" "}
                            {format(new Date(reserva.dataVolta), "PPp", {
                              locale: ptPT,
                            })}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-foreground mb-1">
                          €{parseFloat(reserva.precoFinal).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
