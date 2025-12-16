"use client";

import type React from "react";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Users,
  CreditCard,
  Calendar,
  BarChart3,
  Settings,
  Menu,
  Dumbbell,
  UserCheck,
  LogOut,
  LayoutDashboard,
  TrendingUp,
} from "lucide-react";

const navigation = [
  { name: "Propietario", href: "/owner", icon: LayoutDashboard },
  { name: "Socios", href: "/admin", icon: Users },
  { name: "Membresías", href: "/admin/memberships", icon: CreditCard },
  { name: "Clases", href: "/admin/classes", icon: Calendar },
  { name: "Asistencia", href: "/admin/attendance", icon: UserCheck },
  { name: "Pagos", href: "/admin/payments", icon: BarChart3 },
  // { name: "Reportes", href: "/admin/reports", icon: BarChart3 },
  { name: "Check-in", href: "/admin/scanner", icon: UserCheck },
  // { name: "Entrenador", href: "/trainer", icon: TrendingUp },
];

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar with enhanced styling */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 transform bg-card/95 backdrop-blur-md border-r border-border/50 transition-all duration-300 ease-in-out lg:translate-x-0 shadow-2xl",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo with enhanced styling */}
          <div className="flex h-20 items-center gap-3 border-b border-border/50 px-6 bg-gradient-to-r from-primary/5 to-accent/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 opacity-50"></div>
            <div className="relative z-10 flex items-center gap-3">
              <div className="relative">
                <div className="rounded-full bg-primary/20 p-2 pulse-glow">
                  <Dumbbell className="h-8 w-8 text-primary" />
                </div>
                <div className="absolute inset-0 bg-primary/30 rounded-full blur-lg -z-10"></div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-black">FitList</h1>
                <p className="text-xs text-muted-foreground font-medium">Admin Panel</p>
              </div>
            </div>
          </div>

          {/* Navigation with enhanced styling */}
          <nav className="flex-1 space-y-2 px-4 py-6">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-300 group relative overflow-hidden",
                    isActive
                      ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg glow-primary"
                      : "text-muted-foreground hover:bg-gradient-to-r hover:from-primary/10 hover:to-accent/10 hover:text-foreground hover:shadow-md"
                  )}
                  onClick={() => setSidebarOpen(false)}
                >
                  <div className={cn(
                    "rounded-lg p-2 transition-all duration-300",
                    isActive
                      ? "bg-primary-foreground/20"
                      : "bg-primary/10 group-hover:bg-primary/20"
                  )}>
                    <item.icon className={cn(
                      "h-5 w-5 transition-all duration-300",
                      isActive ? "text-primary-foreground" : "text-primary"
                    )} />
                  </div>
                  <span className="relative z-10">{item.name}</span>
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-xl blur-sm -z-10"></div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer with enhanced styling */}
          <div className="border-t border-border/50 p-4 space-y-2">
            <Button variant="ghost" className="w-full justify-start gap-3 h-12 rounded-xl hover:bg-primary/10 transition-all duration-300">
              <div className="rounded-lg bg-muted/50 p-2">
                <Settings className="h-4 w-4" />
              </div>
              <span className="font-medium">Configuración</span>
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 h-12 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive transition-all duration-300"
            >
              <div className="rounded-lg bg-destructive/10 p-2">
                <LogOut className="h-4 w-4" />
              </div>
              <span className="font-medium">Cerrar Sesión</span>
            </Button>
          </div>
        </div>
      </aside>

      {/* Main content with enhanced styling */}
      <div className="lg:pl-64">
        {/* Top bar with enhanced styling */}
        <header className="sticky top-0 z-30 flex h-20 items-center gap-4 border-b border-border/50 bg-card/80 backdrop-blur-md px-4 lg:px-6 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden h-10 w-10 rounded-xl hover:bg-primary/10 transition-all duration-300"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </Button>
          <div className="flex-1" />
          <div className="flex items-center gap-4 p-3 rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 border border-border/50">
            <div className="text-right">
              <p className="text-sm font-bold text-foreground">Admin</p>
              <p className="text-xs text-muted-foreground font-medium">Administrador</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-primary to-accent flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">AD</span>
            </div>
          </div>
        </header>

        {/* Page content with enhanced spacing */}
        <main className="p-6 lg:p-8 relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 rounded-3xl blur-3xl -z-10 opacity-50"></div>
          <div className="relative z-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
