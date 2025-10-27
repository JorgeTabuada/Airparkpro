import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { AppLayout } from "@/components/layout/AppLayout";
import { MobileSidebar } from "@/components/layout/MobileSidebar";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Perfil from "@/pages/Perfil";
import Viaturas from "@/pages/Viaturas";
import Reservas from "@/pages/Reservas";
import NovaReserva from "@/pages/NovaReserva";
import AdminUtilizadores from "@/pages/AdminUtilizadores";
import EmpresaFinancas from "@/pages/EmpresaFinancas";
import EmpresaRelatorios from "@/pages/EmpresaRelatorios";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminClientes from "@/pages/AdminClientes";
import AdminReservas from "@/pages/AdminReservas";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  // Show landing page while loading or not authenticated
  if (isLoading || !isAuthenticated) {
    return (
      <Switch>
        <Route path="/" component={Landing} />
        <Route component={NotFound} />
      </Switch>
    );
  }

  // Show authenticated routes with app layout
  return (
    <>
      <MobileSidebar />
      <AppLayout>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/perfil" component={Perfil} />
          <Route path="/viaturas" component={Viaturas} />
          <Route path="/reservas" component={Reservas} />
          <Route path="/reservas/nova" component={NovaReserva} />
          <Route path="/admin/utilizadores" component={AdminUtilizadores} />
          <Route path="/empresa/financas" component={EmpresaFinancas} />
          <Route path="/empresa/relatorios" component={EmpresaRelatorios} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/clientes" component={AdminClientes} />
          <Route path="/admin/reservas-admin" component={AdminReservas} />
          <Route component={NotFound} />
        </Switch>
      </AppLayout>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
