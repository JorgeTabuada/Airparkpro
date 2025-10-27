import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Car, Plus, Edit, Trash2, X } from "lucide-react";
import type { Viatura } from "@shared/schema";

export default function Viaturas() {
  const { isLoading: isAuthLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    marca: "",
    modelo: "",
    cor: "",
    matricula: "",
    fotos: [] as string[],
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
      return await apiRequest("POST", "/api/viaturas", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/viaturas"] });
      toast({
        title: "Viatura adicionada",
        description: "A viatura foi adicionada com sucesso.",
      });
      setIsDialogOpen(false);
      resetForm();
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
        title: "Erro ao adicionar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/viaturas/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/viaturas"] });
      toast({
        title: "Viatura removida",
        description: "A viatura foi removida com sucesso.",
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
        title: "Erro ao remover",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      marca: "",
      modelo: "",
      cor: "",
      matricula: "",
      fotos: [],
    });
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.fotos.length === 0) {
      toast({
        title: "Foto obrigatória",
        description: "Adicione pelo menos 1 foto da viatura.",
        variant: "destructive",
      });
      return;
    }

    if (viaturas && viaturas.length >= 10 && !editingId) {
      toast({
        title: "Limite atingido",
        description: "Máximo de 10 viaturas permitido por utilizador.",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate(formData);
  };

  const handleAddPhoto = () => {
    // Placeholder photo URL (in real app, this would handle actual upload)
    const placeholderPhoto = `https://via.placeholder.com/400x300?text=Viatura+${formData.fotos.length + 1}`;
    setFormData({
      ...formData,
      fotos: [...formData.fotos, placeholderPhoto],
    });
  };

  const handleRemovePhoto = (index: number) => {
    setFormData({
      ...formData,
      fotos: formData.fotos.filter((_, i) => i !== index),
    });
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
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground mb-2">
            Viaturas
          </h1>
          <p className="text-muted-foreground">
            Gerencie as suas viaturas (máximo 10 viaturas)
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                resetForm();
                setIsDialogOpen(true);
              }}
              disabled={viaturas && viaturas.length >= 10}
              data-testid="button-add-vehicle"
            >
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Viatura
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingId ? "Editar Viatura" : "Nova Viatura"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="marca">
                  Marca <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="marca"
                  value={formData.marca}
                  onChange={(e) =>
                    setFormData({ ...formData, marca: e.target.value })
                  }
                  placeholder="Ex: Toyota, BMW"
                  required
                  data-testid="input-marca"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="modelo">
                  Modelo <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="modelo"
                  value={formData.modelo}
                  onChange={(e) =>
                    setFormData({ ...formData, modelo: e.target.value })
                  }
                  placeholder="Ex: Corolla, X5"
                  required
                  data-testid="input-modelo"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cor">
                  Cor <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="cor"
                  value={formData.cor}
                  onChange={(e) =>
                    setFormData({ ...formData, cor: e.target.value })
                  }
                  placeholder="Ex: Preto, Branco"
                  required
                  data-testid="input-cor"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="matricula">
                  Matrícula <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="matricula"
                  value={formData.matricula}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      matricula: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="Ex: AA-00-BB"
                  required
                  data-testid="input-matricula"
                />
              </div>

              <div className="space-y-2">
                <Label>
                  Fotos <span className="text-destructive">*</span>
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {formData.fotos.map((foto, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={foto}
                        alt={`Foto ${index + 1}`}
                        className="w-full aspect-square rounded-lg object-cover border border-border"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(index)}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        data-testid={`button-remove-photo-${index}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddPhoto}
                    className="aspect-square rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-accent/5 flex flex-col items-center justify-center gap-2 transition-colors"
                    data-testid="button-add-photo"
                  >
                    <Plus className="w-6 h-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      Adicionar Foto
                    </span>
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Mínimo 1 foto obrigatória. Formatos: JPG, PNG (máx 2MB cada)
                </p>
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  data-testid="button-cancel-vehicle-form"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  data-testid="button-save-vehicle"
                >
                  {createMutation.isPending
                    ? "A guardar..."
                    : editingId
                    ? "Guardar Alterações"
                    : "Adicionar Viatura"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Vehicle Count */}
      {viaturas && (
        <Card className="border-card-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Viaturas Registadas
                </p>
                <p className="text-2xl font-bold">
                  {viaturas.length} / 10
                </p>
              </div>
              <Car className="w-8 h-8 text-muted-foreground" />
            </div>
            {viaturas.length >= 10 && (
              <p className="text-sm text-destructive mt-3">
                Limite máximo de viaturas atingido
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Vehicles Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="border-card-border">
              <CardContent className="p-0">
                <div className="h-48 bg-muted animate-pulse" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-muted animate-pulse rounded" />
                  <div className="h-3 bg-muted animate-pulse rounded w-2/3" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !viaturas || viaturas.length === 0 ? (
        <Card className="border-card-border">
          <CardContent className="p-0">
            <EmptyState
              icon={Car}
              title="Nenhuma viatura registada"
              description="Adicione viaturas para poder criar reservas de estacionamento. É obrigatório ter pelo menos 1 foto por viatura."
              actionLabel="Adicionar Primeira Viatura"
              onAction={() => setIsDialogOpen(true)}
              testId="empty-viaturas"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {viaturas.map((viatura) => (
            <Card
              key={viatura.id}
              className="border-card-border hover:shadow-lg transition-shadow overflow-hidden"
              data-testid={`card-viatura-${viatura.id}`}
            >
              <CardContent className="p-0">
                {/* Photo */}
                <div className="relative h-48 bg-muted">
                  {viatura.fotos && viatura.fotos.length > 0 ? (
                    <img
                      src={viatura.fotos[0]}
                      alt={`${viatura.marca} ${viatura.modelo}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Car className="w-16 h-16 text-muted-foreground" />
                    </div>
                  )}
                  {viatura.fotos && viatura.fotos.length > 1 && (
                    <div className="absolute top-2 right-2 px-2 py-1 rounded-full bg-black/50 text-white text-xs">
                      +{viatura.fotos.length - 1} fotos
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3
                    className="text-lg font-semibold mb-1"
                    data-testid={`text-viatura-name-${viatura.id}`}
                  >
                    {viatura.marca} {viatura.modelo}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-1">
                    {viatura.matricula}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Cor: {viatura.cor}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      data-testid={`button-edit-${viatura.id}`}
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (
                          confirm(
                            "Tem a certeza que deseja remover esta viatura?"
                          )
                        ) {
                          deleteMutation.mutate(viatura.id);
                        }
                      }}
                      data-testid={`button-delete-${viatura.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
