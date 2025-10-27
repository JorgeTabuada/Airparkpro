import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  User,
  Car,
  Calendar,
  Users,
  DollarSign,
  FileText,
  LogOut,
  Shield,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

const menuItems = {
  cliente: [
    { path: "/", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/perfil", icon: User, label: "Perfil" },
    { path: "/viaturas", icon: Car, label: "Viaturas" },
    { path: "/reservas", icon: Calendar, label: "Reservas" },
  ],
  adminEmpresa: [
    { path: "/admin/utilizadores", icon: Users, label: "Utilizadores" },
    { path: "/empresa/financas", icon: DollarSign, label: "Finanças" },
    { path: "/empresa/relatorios", icon: FileText, label: "Relatórios" },
  ],
  adminMultipark: [
    { path: "/admin", icon: Shield, label: "Dashboard Admin" },
    { path: "/admin/clientes", icon: Users, label: "Clientes" },
    { path: "/admin/reservas-admin", icon: Calendar, label: "Reservas" },
    { path: "/admin/empresas", icon: Building2, label: "Empresas" },
  ],
};

export function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  const isAdminEmpresa =
    user?.tipoPerfil === "admin_empresa" ||
    user?.tipoPerfil === "gestor_empresa";

  const isAdminMultipark = user?.tipoPerfil === "admin_multipark";

  const allMenuItems = [
    ...(isAdminMultipark ? [] : menuItems.cliente),
    ...(isAdminEmpresa ? menuItems.adminEmpresa : []),
    ...(isAdminMultipark ? menuItems.adminMultipark : []),
  ];

  return (
    <div className="fixed left-0 top-0 h-full w-64 border-r bg-sidebar border-sidebar-border flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <Logo size="md" showText={true} />
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {allMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location === item.path;

          return (
            <Link
              key={item.path}
              href={item.path}
              data-testid={`link-${item.label.toLowerCase().replace(/\s/g, "-")}`}
            >
              <a
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </a>
            </Link>
          );
        })}
      </nav>

      {/* User Profile & Logout */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-3">
          <img
            src={user?.profileImageUrl || "https://via.placeholder.com/40"}
            alt={user?.nome || "Utilizador"}
            className="w-10 h-10 rounded-full object-cover"
            data-testid="img-profile-sidebar"
          />
          <div className="flex-1 min-w-0">
            <p
              className="text-sm font-medium text-sidebar-foreground truncate"
              data-testid="text-user-name"
            >
              {user?.nome || `${user?.firstName} ${user?.lastName}`}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.email}
            </p>
          </div>
        </div>
        <a
          href="/api/logout"
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg text-sidebar-foreground hover:bg-sidebar-accent/50 transition-colors"
          data-testid="button-logout"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </a>
      </div>
    </div>
  );
}
