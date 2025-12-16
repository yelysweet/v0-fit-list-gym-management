"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MemberLayout } from "@/components/member-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, QrCode, TrendingUp, Clock, Award } from "lucide-react";

export default function MemberDashboardPage() {
  const router = useRouter();
  const [memberData, setMemberData] = useState<any>(null);

  useEffect(() => {
    // Verificar sesión
    const session = localStorage.getItem("member_session");
    if (!session) {
      router.push("/member/login");
      return;
    }

    // Mock data del socio
    const sessionData = JSON.parse(session);
    setMemberData({
      name: "Juan Pérez",
      email: sessionData.email,
      membership: {
        type: "Premium",
        status: "active",
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
        days_remaining: 30,
      },
      stats: {
        visits_this_month: 12,
        classes_attended: 8,
        total_visits: 156,
      },
    });
  }, [router]);

  if (!memberData) {
    return null;
  }

  return (
    <MemberLayout>
      <div className="space-y-8">
        {/* Welcome Header with enhanced styling */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 rounded-2xl blur-xl"></div>
          <div className="relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 card-hover">
            <h1 className="text-4xl font-bold tracking-tight text-black mb-2">
              ¡Bienvenido, {memberData.name}!
            </h1>
            <p className="text-muted-foreground text-lg">Email: {memberData.email}</p>
            <div className="mt-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-accent rounded-full animate-pulse"></div>
              <span className="text-sm text-accent font-medium">Cuenta activa</span>
            </div>
          </div>
        </div>

        {/* Membership Status with enhanced styling */}
        <Card className="border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10 card-hover glow-primary relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-16 translate-x-16"></div>
          <CardHeader className="relative z-10">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <Award className="h-6 w-6 text-primary" />
                  Membresía {memberData.membership.type}
                </CardTitle>
                <CardDescription className="text-base">Estado de tu membresía actual</CardDescription>
              </div>
              <Badge variant="default" className="text-base px-4 py-2 bg-gradient-to-r from-primary to-accent text-primary-foreground border-0 pulse-glow">
                Activa
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="flex items-center gap-4 p-4 rounded-lg bg-card/50 border border-border/50">
                <div className="rounded-full bg-primary/10 p-3">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Vence el</p>
                  <p className="font-bold text-lg text-foreground">
                    {memberData.membership.end_date}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 rounded-lg bg-card/50 border border-border/50">
                <div className="rounded-full bg-accent/10 p-3">
                  <Clock className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Días restantes
                  </p>
                  <p className="font-bold text-lg text-foreground">
                    {memberData.membership.days_remaining} días
                  </p>
                </div>
              </div>
            </div>
            <Button className="mt-6 w-full h-12 text-base font-semibold btn-glow bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground border-0 transition-all duration-300">
              Renovar Membresía
            </Button>
          </CardContent>
        </Card>

        {/* Stats Cards with enhanced styling */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="card-hover border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-base font-semibold text-foreground">
                Visitas Este Mes
              </CardTitle>
              <div className="rounded-full bg-accent/10 p-2">
                <TrendingUp className="h-5 w-5 text-accent" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground mb-1">
                {memberData.stats.visits_this_month}
              </div>
              <p className="text-sm text-accent font-medium">
                +3 vs mes anterior
              </p>
            </CardContent>
          </Card>
          <Card className="card-hover border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-base font-semibold text-foreground">
                Clases Asistidas
              </CardTitle>
              <div className="rounded-full bg-primary/10 p-2">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground mb-1">
                {memberData.stats.classes_attended}
              </div>
              <p className="text-sm text-muted-foreground font-medium">Este mes</p>
            </CardContent>
          </Card>
          <Card className="card-hover border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-base font-semibold text-foreground">
                Total Visitas
              </CardTitle>
              <div className="rounded-full bg-accent/10 p-2">
                <Award className="h-5 w-5 text-accent" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground mb-1">
                {memberData.stats.total_visits}
              </div>
              <p className="text-sm text-muted-foreground font-medium">Desde el inicio</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions with enhanced styling */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card
            className="cursor-pointer transition-all duration-300 hover:scale-105 border-border/50 bg-card/80 backdrop-blur-sm card-hover glow-primary"
            onClick={() => router.push("/member/qr")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 p-4">
                  <QrCode className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-foreground">Mi Código QR</CardTitle>
                  <CardDescription className="text-base">Para check-in rápido</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card
            className="cursor-pointer transition-all duration-300 hover:scale-105 border-border/50 bg-card/80 backdrop-blur-sm card-hover glow-accent"
            onClick={() => router.push("/member/classes")}
          >
            <CardHeader className="pb-4">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-gradient-to-br from-accent/20 to-accent/10 p-4">
                  <Calendar className="h-8 w-8 text-accent" />
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-foreground">Reservar Clase</CardTitle>
                  <CardDescription className="text-base">Ver horario disponible</CardDescription>
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* Recent Activity with enhanced styling */}
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm card-hover">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
              <Clock className="h-6 w-6 text-primary" />
              Actividad Reciente
            </CardTitle>
            <CardDescription className="text-base">Tus últimas visitas al gimnasio</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { date: "Hoy", time: "18:30", duration: "1h 45m" },
                { date: "Ayer", time: "07:00", duration: "1h 30m" },
                { date: "Hace 2 días", time: "19:00", duration: "2h 00m" },
              ].map((visit, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-background to-primary/5 border border-border/30 hover:border-primary/30 transition-all duration-300"
                >
                  <div>
                    <p className="font-semibold text-foreground text-base">{visit.date}</p>
                    <p className="text-sm text-muted-foreground">
                      Entrada: {visit.time}
                    </p>
                  </div>
                  <Badge variant="secondary" className="px-3 py-1 text-sm font-medium bg-accent/10 text-accent border-accent/20">
                    {visit.duration}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MemberLayout>
  );
}
