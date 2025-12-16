"use client";

import React, { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, UserCheck, CreditCard } from "lucide-react";
import type { Member } from "@/lib/types";
import type { PaymentMethod } from "@/lib/types";

export default function NewMembershipForm({
  members,
  types,
  onCancel,
  onCreate,
  isSubmitting,
}: {
  members: Member[];
  types: any[];
  onCancel: () => void;
  onCreate: (payload: {
    member_id: string;
    membership_type_id: string;
    start_date: string;
    end_date: string;
    status: string;
    createPayment?: boolean;
    paymentData?: {
      amount: number;
      payment_method: PaymentMethod;
      payment_date: string;
      concept: string;
      notes?: string;
    };
  }) => Promise<void>;
  isSubmitting?: boolean;
}) {
  const [memberId, setMemberId] = useState<string>("");
  const [typeId, setTypeId] = useState<string>("");
  const today = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState<string>(today);
  
  // Estados para búsqueda por DNI
  const [searchMode, setSearchMode] = useState<'select' | 'dni'>('select');
  const [dniSearch, setDniSearch] = useState<string>("");
  const [searchedMember, setSearchedMember] = useState<Member | null>(null);
  const [dniSearching, setDniSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string>("");

  // Estados para el pago
  const [createPayment, setCreatePayment] = useState<boolean>(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [paymentNotes, setPaymentNotes] = useState<string>("");

  useEffect(() => {
    if (members.length > 0 && !memberId) {
      setMemberId(members[0].id);
    }
  }, [members, memberId]);

  useEffect(() => {
    if (types.length > 0 && !typeId) {
      setTypeId(types[0].id);
    }
  }, [types, typeId]);

  // Función para buscar socio por DNI
  const searchMemberByDni = async () => {
    if (!dniSearch || dniSearch.length !== 8) {
      setSearchError("Ingresa un DNI válido de 8 dígitos");
      return;
    }
    
    setDniSearching(true);
    setSearchError("");
    setSearchedMember(null);
    
    try {
      // Buscar en la lista de miembros cargada
      const foundMember = members.find(m => m.dni === dniSearch);
      if (foundMember) {
        setSearchedMember(foundMember);
        setMemberId(foundMember.id);
        setSearchError("");
      } else {
        setSearchError("Socio no encontrado con ese DNI");
        setMemberId("");
      }
    } catch (error) {
      console.error("Error searching member:", error);
      setSearchError("Error al buscar socio");
      setMemberId("");
    } finally {
      setDniSearching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const type = types.find((t) => t.id === typeId);
    const duration = type?.duration_days ?? 30;
    const start = new Date(startDate);
    const end = new Date(start.getTime() + duration * 24 * 60 * 60 * 1000);
    
    const payload: any = {
      member_id: memberId,
      membership_type_id: typeId,
      start_date: startDate,
      end_date: end.toISOString().split("T")[0],
      status: "active",
    };

    // Agregar datos de pago si está habilitado
    if (createPayment) {
      payload.createPayment = true;
      payload.paymentData = {
        amount: type?.price || 0,
        payment_method: paymentMethod,
        payment_date: today,
        concept: `Pago de membresía: ${type?.name}`,
        notes: paymentNotes || undefined,
      };
    }

    await onCreate(payload);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid gap-4 py-4">
        {/* Sección de Socio con búsqueda */}
        <div className="space-y-4">
          <div className="flex gap-2">
            <Button
              type="button"
              variant={searchMode === 'select' ? 'default' : 'outline'}
              size="sm"
              onClick={() => {
                setSearchMode('select');
                setDniSearch("");
                setSearchedMember(null);
                setSearchError("");
              }}
            >
              <UserCheck className="h-4 w-4 mr-1" />
              Seleccionar Socio
            </Button>
            <Button
              type="button"
              variant={searchMode === 'dni' ? 'default' : 'outline'}
              size="sm"
              onClick={() => {
                setSearchMode('dni');
                setMemberId("");
                setSearchError("");
              }}
            >
              <Search className="h-4 w-4 mr-1" />
              Buscar por DNI
            </Button>
          </div>

          {searchMode === 'select' && (
            <div className="space-y-2">
              <Label>Socio</Label>
              <Select value={memberId} onValueChange={setMemberId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un socio" />
                </SelectTrigger>
                <SelectContent>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.first_name} {member.last_name} ({member.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {searchMode === 'dni' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Número de DNI</Label>
                <div className="flex gap-2">
                  <Input
                    type="text"
                    placeholder="Ingresa 8 dígitos"
                    value={dniSearch}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '').slice(0, 8);
                      setDniSearch(value);
                      setSearchError("");
                      setSearchedMember(null);
                    }}
                    maxLength={8}
                    className="text-center"
                    disabled={dniSearching}
                  />
                  <Button
                    type="button"
                    onClick={searchMemberByDni}
                    disabled={dniSearching || dniSearch.length !== 8}
                  >
                    {dniSearching ? "Buscando..." : "Buscar"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Solo números, máximo 8 dígitos
                </p>
                {searchError && (
                  <p className="text-sm text-destructive text-center">
                    {searchError}
                  </p>
                )}
              </div>

              {searchedMember && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="font-medium text-green-800">
                    ✓ {searchedMember.first_name} {searchedMember.last_name}
                  </p>
                  <p className="text-sm text-green-600">
                    {searchedMember.email}
                  </p>
                  <p className="text-xs text-green-600">
                    DNI: {searchedMember.dni}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="space-y-2">
          <Label>Tipo de Membresía</Label>
          <Select value={typeId} onValueChange={setTypeId}>
            <SelectTrigger>
              <SelectValue placeholder="Selecciona un tipo" />
            </SelectTrigger>
            <SelectContent>
              {types.map((type) => (
                <SelectItem key={type.id} value={type.id}>
                  {type.name} - S/{type.price}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Inicio</Label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="border rounded px-2 py-1"
          />
        </div>

        {/* Sección de Pago Opcional */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="create-payment"
              checked={createPayment}
              onChange={(e) => setCreatePayment(e.target.checked)}
              className="rounded"
            />
            <Label htmlFor="create-payment" className="text-sm font-medium">
              Registrar pago de membresía
            </Label>
          </div>

          {createPayment && (
            <Card className="border-dashed">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Información del Pago
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm">Monto</Label>
                    <Input
                      type="number"
                      value={types.find((t) => t.id === typeId)?.price || 0}
                      readOnly
                      className="bg-muted"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm">Método de Pago</Label>
                    <Select value={paymentMethod} onValueChange={(value: PaymentMethod) => setPaymentMethod(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">Efectivo</SelectItem>
                        <SelectItem value="card">Tarjeta</SelectItem>
                        <SelectItem value="transfer">Transferencia</SelectItem>
                        <SelectItem value="other">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Notas (opcional)</Label>
                  <Input
                    placeholder="Notas adicionales del pago..."
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creando..." : "Activar Membresía"}
        </Button>
      </div>
    </form>
  );
}
