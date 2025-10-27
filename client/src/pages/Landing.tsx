import { Plane, Shield, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            {/* Logo */}
            <div className="flex justify-center mb-8">
              <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
                <Plane className="w-12 h-12 text-primary-foreground" />
              </div>
            </div>

            {/* Headline */}
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-foreground mb-6">
              Airpark Pro
            </h1>
            <p className="text-xl text-muted-foreground mb-4 max-w-2xl mx-auto">
              Sistema de gestão de parque de estacionamento de aeroporto
            </p>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Gerencie reservas, viaturas e utilizadores com facilidade.
              Descontos exclusivos Airpark Pro de 20-25%.
            </p>

            {/* CTA */}
            <div className="flex gap-4 justify-center">
              <Button
                size="lg"
                className="text-base px-8"
                asChild
                data-testid="button-login"
              >
                <a href="/api/login">Iniciar Sessão</a>
              </Button>
            </div>

            {/* Trust Badge */}
            <div className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>Conforme RGPD • Dados seguros</span>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20">
            <Card className="border-card-border">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Calendar className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  Reservas Simplificadas
                </h3>
                <p className="text-sm text-muted-foreground">
                  Crie e gerencie reservas em poucos cliques. Sistema intuitivo
                  com validação automática de datas e horários.
                </p>
              </CardContent>
            </Card>

            <Card className="border-card-border">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Sparkles className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  Descontos Exclusivos
                </h3>
                <p className="text-sm text-muted-foreground">
                  Aproveite descontos de 20-25% em todas as reservas. Economia
                  garantida para particulares e empresas.
                </p>
              </CardContent>
            </Card>

            <Card className="border-card-border">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-lg bg-chart-2/10 flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-chart-2" />
                </div>
                <h3 className="text-lg font-semibold mb-2">
                  Gestão Completa
                </h3>
                <p className="text-sm text-muted-foreground">
                  Dashboard completo com relatórios financeiros, gestão de
                  viaturas e utilizadores empresariais.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Additional Info */}
          <div className="mt-16 text-center">
            <p className="text-sm text-muted-foreground mb-4">
              Plataforma de gestão profissional para:
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <span className="px-4 py-2 rounded-full bg-muted text-sm font-medium">
                Clientes Particulares
              </span>
              <span className="px-4 py-2 rounded-full bg-muted text-sm font-medium">
                Empresas
              </span>
              <span className="px-4 py-2 rounded-full bg-muted text-sm font-medium">
                Gestores
              </span>
              <span className="px-4 py-2 rounded-full bg-muted text-sm font-medium">
                Administradores
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} Airpark Pro. Todos os direitos
            reservados.
          </p>
        </div>
      </div>
    </div>
  );
}

function Calendar({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  );
}
