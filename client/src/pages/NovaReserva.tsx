import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Calendar, Car, CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";
import type { Viatura } from "@shared/schema";

export default function NovaReserva() {
  const [, setLocation] = useLocation();
  const { isLoading: isAuthLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    viaturaId: "",
    dataIda: "",
    horaIda: "",
    dataVolta: "",
    horaVolta: "",
    lavagem: false,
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

  const { data: viaturas, isLoading } = useQuery<Viatura[]>({
    queryKey: ["/api/viaturas"],
    enabled: isAuthenticated,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const dataIda = new Date(`${data.dataIda}T${data.horaIda}`);
      const dataVolta = new Date(`${data.dataVolta}T${data.horaVolta}`);

      return await apiRequest("POST", "/api/reservas", {
        viaturaId: data.viaturaId,
        dataIda: dataIda.toISOString(),
        dataVolta: dataVolta.toISOString(),
        lavagem: data.lavagem,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reservas"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({
        title: "Reserva criada",
        description: "A sua reserva foi criada com sucesso.",
      });
      setLocation("/reservas");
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
        title: "Erro ao criar reserva",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleNext = () => {
    if (step === 1 && !formData.viaturaId) {
      toast({
        title: "Selecione uma viatura",
        variant: "destructive",
      });
      return;
    }

    if (step === 2 && (!formData.dataIda || !formData.horaIda)) {
      toast({
        title: "Preencha data e hora de ida",
        variant: "destructive",
      });
      return;
    }

    if (step === 3) {
      if (!formData.dataVolta || !formData.horaVolta) {
        toast({
          title: "Preencha data e hora de volta",
          variant: "destructive",
        });
        return;
      }

      const dataIda = new Date(`${formData.dataIda}T${formData.horaIda}`);
      const dataVolta = new Date(`${formData.dataVolta}T${formData.horaVolta}`);

      if (dataVolta <= dataIda) {
        toast({
          title: "Data inválida",
          description: "A data de volta deve ser posterior à data de ida.",
          variant: "destructive",
        });
        return;
      }
    }

    setStep(step + 1);
  };

  const handleSubmit = () => {
    createMutation.mutate(formData);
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

  if (!viaturas || viaturas.length === 0) {
    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">
            Nova Reserva
          </h1>
          <p className="text-muted-foreground">
            Crie uma nova reserva de estacionamento
          </p>
        </div>

        <Card className="border-l-4 border-l-yellow-500">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-1">
                  Nenhuma viatura registada
                </h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Precisa de ter pelo menos uma viatura registada para criar uma
                  reserva.
                </p>
                <Button
                  size="sm"
                  onClick={() => setLocation("/viaturas")}
                  data-testid="button-add-vehicle-first"
                >
                  Adicionar Viatura
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">
          Nova Reserva
        </h1>
        <p className="text-muted-foreground">
          Crie uma nova reserva de estacionamento em 4 passos simples
        </p>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between">
        {[1, 2, 3, 4].map((num) => (
          <div key={num} className="flex-1 flex items-center">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step >= num
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {step > num ? <CheckCircle2 className="w-5 h-5" /> : num}
              </div>
              <span className="text-xs mt-2 text-muted-foreground">
                {num === 1
                  ? "Viatura"
                  : num === 2
                  ? "Data Ida"
                  : num === 3
                  ? "Data Volta"
                  : "Confirmar"}
              </span>
            </div>
            {num < 4 && (
              <div
                className={`flex-1 h-1 ${
                  step > num ? "bg-primary" : "bg-muted"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <Card className="border-card-border">
        <CardContent className="p-8">
          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <Car className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-semibold">Selecione a Viatura</h2>
              </div>

              <div className="space-y-2">
                <Label htmlFor="viatura">Viatura</Label>
                <Select
                  value={formData.viaturaId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, viaturaId: value })
                  }
                >
                  <SelectTrigger id="viatura" data-testid="select-viatura">
                    <SelectValue placeholder="Escolha uma viatura" />
                  </SelectTrigger>
                  <SelectContent>
                    {viaturas?.map((viatura) => (
                      <SelectItem key={viatura.id} value={viatura.id}>
                        {viatura.marca} {viatura.modelo} - {viatura.matricula}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <Calendar className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-semibold">Data e Hora de Ida</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dataIda">Data</Label>
                  <Input
                    id="dataIda"
                    type="date"
                    value={formData.dataIda}
                    onChange={(e) =>
                      setFormData({ ...formData, dataIda: e.target.value })
                    }
                    data-testid="input-data-ida"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="horaIda">Hora</Label>
                  <Input
                    id="horaIda"
                    type="time"
                    value={formData.horaIda}
                    onChange={(e) =>
                      setFormData({ ...formData, horaIda: e.target.value })
                    }
                    data-testid="input-hora-ida"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <Calendar className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-semibold">Data e Hora de Volta</h2>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dataVolta">Data</Label>
                  <Input
                    id="dataVolta"
                    type="date"
                    value={formData.dataVolta}
                    onChange={(e) =>
                      setFormData({ ...formData, dataVolta: e.target.value })
                    }
                    data-testid="input-data-volta"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="horaVolta">Hora</Label>
                  <Input
                    id="horaVolta"
                    type="time"
                    value={formData.horaVolta}
                    onChange={(e) =>
                      setFormData({ ...formData, horaVolta: e.target.value })
                    }
                    data-testid="input-hora-volta"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <CheckCircle2 className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-semibold">Confirmar Reserva</h2>
              </div>

              <div className="p-6 bg-accent/5 rounded-lg space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Viatura:</span>
                  <span className="font-medium">
                    {viaturas?.find((v) => v.id === formData.viaturaId)?.marca}{" "}
                    {viaturas?.find((v) => v.id === formData.viaturaId)?.modelo}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Data/Hora Ida:</span>
                  <span className="font-medium">
                    {formData.dataIda} {formData.horaIda}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Data/Hora Volta:</span>
                  <span className="font-medium">
                    {formData.dataVolta} {formData.horaVolta}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 p-4 border rounded-lg">
                <Checkbox
                  id="lavagem"
                  checked={formData.lavagem}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, lavagem: checked === true })
                  }
                  data-testid="checkbox-lavagem"
                />
                <Label
                  htmlFor="lavagem"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  Adicionar lavagem (+€15.00)
                </Label>
              </div>

              <div className="p-6 bg-primary/5 rounded-lg border border-primary/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Desconto Airpark Pro (20%):</span>
                  <span className="text-sm font-medium text-green-600">-€20.00</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Total a Pagar:</span>
                  <span className="text-2xl font-bold text-primary">€80.00</span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 justify-between mt-8">
            <Button
              type="button"
              variant="outline"
              onClick={() => (step === 1 ? setLocation("/reservas") : setStep(step - 1))}
              data-testid="button-back"
            >
              {step === 1 ? "Cancelar" : "Voltar"}
            </Button>
            <Button
              type="button"
              onClick={step === 4 ? handleSubmit : handleNext}
              disabled={createMutation.isPending}
              data-testid={step === 4 ? "button-confirm" : "button-next"}
            >
              {createMutation.isPending
                ? "A criar..."
                : step === 4
                ? "Confirmar Reserva"
                : "Continuar"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
