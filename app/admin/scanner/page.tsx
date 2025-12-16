"use client";

import type React from "react";

import { useState, useEffect, useRef } from "react";
import { AdminLayout } from "@/components/admin-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  UserCheck,
  Trash2,
} from "lucide-react";

export default function CheckInPage() {
  const [scanResult, setScanResult] = useState<any>(null);
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dniInput, setDniInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [recentCheckIns, setRecentCheckIns] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Cargar miembros
  const loadMembers = async () => {
    try {
      const response = await fetch("/api/members", { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setMembers(data.data || []);
        }
      }
    } catch (error) {
      console.error("Error loading members:", error);
    }
  };

  // Cargar asistencias recientes
  const loadRecentCheckIns = async () => {
    try {
      const response = await fetch("/api/attendance", { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Ordenar por más reciente y tomar los últimos 5
          const sorted = (data.data || [])
            .sort(
              (a: any, b: any) =>
                new Date(b.check_in_time).getTime() -
                new Date(a.check_in_time).getTime()
            )
            .slice(0, 5);
          setRecentCheckIns(sorted);
        }
      }
    } catch (error) {
      console.error("Error loading recent check-ins:", error);
    }
  };

  useEffect(() => {
    loadMembers();
    loadRecentCheckIns();
  }, []);

  // Esta función ya no se usa, todo se maneja por handleManualCheckIn con ID directo

  const handleManualCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberId || loading) return;

    setLoading(true);

    try {
      const member = members.find((m) => m.id === selectedMemberId);

      if (!member) {
        setScanResult({
          success: false,
          message: "Socio no encontrado",
          type: "error",
        });
        setLoading(false);
        return;
      }

      // Verificar estado del socio
      if (member.status !== "active") {
        setScanResult({
          success: false,
          message: "Membresía inactiva o suspendida",
          type: "warning",
          member,
        });
        setLoading(false);
        return;
      }

      // Registrar check-in en la API usando directamente el member_id
      const checkInResponse = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: member.id,
          check_in_time: new Date().toISOString(),
        }),
      });

      if (!checkInResponse.ok) {
        setScanResult({
          success: false,
          message: "Error al registrar check-in",
          type: "error",
        });
        setLoading(false);
        return;
      }

      // Check-in exitoso
      setScanResult({
        success: true,
        message: "Check-in registrado exitosamente",
        type: "success",
        member,
        timestamp: new Date().toLocaleTimeString("es-ES"),
      });

      // Recargar lista de check-ins recientes
      loadRecentCheckIns();

      // Limpiar después de 3 segundos
      setTimeout(() => {
        setScanResult(null);
        setSelectedMemberId("");
        setSearchQuery("");
      }, 3000);
    } catch (error) {
      console.error("Error during manual check-in:", error);
      setScanResult({
        success: false,
        message: "Error al procesar check-in",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDniCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dniInput || dniInput.length !== 8 || loading) return;

    setIsProcessing(true);
    setLoading(true);

    try {
      // Buscar socio por DNI
      const member = members.find((m: any) => m.dni === dniInput);

      if (!member) {
        setScanResult({
          success: false,
          message: "Socio no encontrado con ese DNI",
          type: "error",
        });
        setIsProcessing(false);
        setLoading(false);
        return;
      }

      // Verificar estado del socio
      if (member.status !== "active") {
        setScanResult({
          success: false,
          message: "Membresía inactiva o suspendida",
          type: "warning",
          member,
        });
        setIsProcessing(false);
        setLoading(false);
        return;
      }

      // Registrar check-in
      const checkInResponse = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: member.id,
          check_in_time: new Date().toISOString(),
        }),
      });

      if (!checkInResponse.ok) {
        setScanResult({
          success: false,
          message: "Error al registrar check-in",
          type: "error",
        });
        setIsProcessing(false);
        setLoading(false);
        return;
      }

      // Check-in exitoso
      setScanResult({
        success: true,
        message: "Check-in registrado exitosamente",
        type: "success",
        member,
        timestamp: new Date().toLocaleTimeString("es-ES"),
      });

      loadRecentCheckIns();

      // Limpiar después de 3 segundos
      setTimeout(() => {
        setScanResult(null);
        setDniInput("");
      }, 3000);
    } catch (error) {
      console.error("Error during DNI check-in:", error);
      setScanResult({
        success: false,
        message: "Error al procesar check-in",
        type: "error",
      });
    } finally {
      setIsProcessing(false);
      setLoading(false);
    }
  };

  const handleDeleteCheckIn = async (checkInId: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este check-in?")) {
      return;
    }

    try {
      const response = await fetch(`/api/attendance/${checkInId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        // Recargar lista de check-ins recientes
        loadRecentCheckIns();
        setScanResult({
          success: true,
          message: "Check-in eliminado exitosamente",
          type: "success",
        });
        setTimeout(() => setScanResult(null), 3000);
      } else {
        setScanResult({
          success: false,
          message: "Error al eliminar check-in",
          type: "error",
        });
        setTimeout(() => setScanResult(null), 3000);
      }
    } catch (error) {
      console.error("Error deleting check-in:", error);
      setScanResult({
        success: false,
        message: "Error al eliminar check-in",
        type: "error",
      });
      setTimeout(() => setScanResult(null), 3000);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-black">
            Check-in
          </h1>
          <p className="text-muted-foreground">
            Registra la entrada de socios mediante DNI
          </p>
        </div>

        {/* Check-in Card */}
        <div className="flex justify-center">
          <Card className="w-full max-w-2xl">
            <CardHeader className="text-center">
              <CardTitle>Check-in por DNI</CardTitle>
              <CardDescription>
                Ingresa el DNI del socio (8 dígitos)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* DNI Input Form */}
              <form onSubmit={handleDniCheckIn} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="dni" className="text-sm font-medium">
                    Número de DNI
                  </label>
                  <Input
                    id="dni"
                    type="text"
                    placeholder="Ingresa 8 dígitos"
                    value={dniInput}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 8);
                      setDniInput(value);
                    }}
                    maxLength={8}
                    className="text-center text-lg tracking-wider"
                    disabled={isProcessing}
                  />
                  <p className="text-xs text-muted-foreground text-center">
                    Solo números, máximo 8 dígitos
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2"
                  disabled={isProcessing || dniInput.length !== 8}
                >
                  <UserCheck className="h-4 w-4" />
                  {isProcessing ? "Procesando..." : "Registrar Check-in"}
                </Button>
              </form>

              {/* Scan Result */}
              {scanResult && (
                <Alert
                  variant={
                    scanResult.type === "error" ? "destructive" : "default"
                  }
                  className={
                    scanResult.type === "success"
                      ? "border-accent bg-accent/10"
                      : scanResult.type === "warning"
                      ? "border-yellow-500 bg-yellow-500/10"
                      : ""
                  }
                >
                  <div className="flex items-start gap-3">
                    {scanResult.type === "success" && (
                      <CheckCircle2 className="h-5 w-5 text-accent" />
                    )}
                    {scanResult.type === "warning" && (
                      <AlertCircle className="h-5 w-5 text-yellow-500" />
                    )}
                    {scanResult.type === "error" && (
                      <XCircle className="h-5 w-5" />
                    )}
                    <div className="flex-1">
                      <AlertDescription className="font-semibold">
                        {scanResult.message}
                      </AlertDescription>
                      {scanResult.member && (
                        <div className="mt-2 space-y-1 text-sm">
                          <p>
                            Socio: {scanResult.member.first_name}{" "}
                            {scanResult.member.last_name}
                          </p>
                          {scanResult.member.email && (
                            <p>Email: {scanResult.member.email}</p>
                          )}
                          {scanResult.timestamp && (
                            <p>Hora: {scanResult.timestamp}</p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Check-ins */}
        <Card>
          <CardHeader>
            <CardTitle>Últimos Check-ins</CardTitle>
            <CardDescription>Registros recientes de entrada</CardDescription>
          </CardHeader>
          <CardContent>
            {recentCheckIns.length > 0 ? (
              <div className="space-y-3">
                {recentCheckIns.map((record, index) => {
                  const checkInDate = new Date(record.check_in_time);
                  const now = new Date();
                  const diffMinutes = Math.floor(
                    (now.getTime() - checkInDate.getTime()) / 60000
                  );

                  let timeText = "";
                  if (diffMinutes < 1) {
                    timeText = "Ahora mismo";
                  } else if (diffMinutes < 60) {
                    timeText = `Hace ${diffMinutes} minuto${
                      diffMinutes !== 1 ? "s" : ""
                    }`;
                  } else {
                    const diffHours = Math.floor(diffMinutes / 60);
                    timeText = `Hace ${diffHours} hora${
                      diffHours !== 1 ? "s" : ""
                    }`;
                  }

                  return (
                    <div
                      key={record.id || index}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-full bg-accent/10 p-2">
                          <CheckCircle2 className="h-5 w-5 text-accent" />
                        </div>
                        <div>
                          <p className="font-medium">
                            {record.member?.first_name || "N/A"}{" "}
                            {record.member?.last_name || ""}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {record.member?.email || "Sin email"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <Badge variant="default">Registrado</Badge>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {timeText}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteCheckIn(record.id)}
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          title="Eliminar check-in"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                No hay check-ins registrados aún
              </p>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Instrucciones de Uso</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>
              • Solicita al socio su número de DNI (8 dígitos)
            </p>
            <p>• Ingresa el DNI en el campo correspondiente</p>
            <p>
              • El sistema verificará automáticamente si el socio existe y está activo
            </p>
            <p>
              • Si el DNI no se encuentra, verifica que esté correctamente escrito
            </p>
            <p>• En caso de problemas, contacta al administrador del sistema</p>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
