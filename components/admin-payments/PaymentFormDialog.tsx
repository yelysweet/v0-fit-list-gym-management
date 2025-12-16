"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Search, UserCheck } from "lucide-react";
import { mockMembershipTypes } from "@/lib/db-client";

type Membership = any;

export default function PaymentFormDialog({
  onCreate,
}: {
  onCreate: (data: PaymentFormData) => Promise<any> | any;
}) {
  const [open, setOpen] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [formData, setFormData] = useState<PaymentFormData>({
    member_id: "",
    amount: 0,
    payment_method: "cash",
    payment_date: new Date().toISOString().split("T")[0],
    concept: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  // Estados para búsqueda por DNI
  const [searchMode, setSearchMode] = useState<'select' | 'dni'>('select');
  const [dniSearch, setDniSearch] = useState<string>("");
  const [searchedMember, setSearchedMember] = useState<Member | null>(null);
  const [dniSearching, setDniSearching] = useState<boolean>(false);
  const [searchError, setSearchError] = useState<string>("");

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
        setFormData(prev => ({ ...prev, member_id: foundMember.id, membership_id: "" }));
        setSearchError("");
      } else {
        setSearchError("Socio no encontrado con ese DNI");
        setFormData(prev => ({ ...prev, member_id: "", membership_id: "" }));
      }
    } catch (error) {
      console.error("Error searching member:", error);
      setSearchError("Error al buscar socio");
      setFormData(prev => ({ ...prev, member_id: "", membership_id: "" }));
    } finally {
      setDniSearching(false);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSubmitting(true);
    try {
      await onCreate(formData);
      setOpen(false);
    } catch (err) {
      // swallow: hook will set error state if needed
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    let mounted = true;
    async function load() {
      try {
        const [mRes, msRes] = await Promise.all([
          fetch("/api/members", { cache: "no-store" }),
          fetch("/api/memberships", { cache: "no-store" }),
        ]);
        if (!mRes.ok || !msRes.ok) return;
        const mJson = await mRes.json();
        const msJson = await msRes.json();
        if (mounted) {
          setMembers(mJson.data || []);
          setMemberships(msJson.data || []);
        }
      } catch (e) {
        // ignore load errors for now
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [open]);

  // when membership selected, try to autofill amount and concept
  useEffect(() => {
    if (!formData.membership_id) return;
    const m = memberships.find((x) => x.id === formData.membership_id);
    if (!m) return;
    // try membership.denormalized membership_type or fall back to mock types
    const mt =
      m.membership_type ||
      mockMembershipTypes.find((t) => t.id === m.membership_type_id);
    if (mt && typeof mt.price === "number") {
      setFormData((prev) => ({ ...prev, amount: mt.price }));
    }
    if (mt && mt.name) {
      setFormData((prev) => ({ ...prev, concept: `Membresía ${mt.name}` }));
    }
  }, [formData.membership_id, memberships]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">Registrar Pago</Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Registrar Pago</DialogTitle>
            <DialogDescription>
              Registra un nuevo pago en el sistema
            </DialogDescription>
          </DialogHeader>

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
                    setFormData(prev => ({ ...prev, member_id: "", membership_id: "" }));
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
                    setFormData(prev => ({ ...prev, member_id: "", membership_id: "" }));
                    setSearchError("");
                  }}
                >
                  <Search className="h-4 w-4 mr-1" />
                  Buscar por DNI
                </Button>
              </div>

              {searchMode === 'select' && (
                <div className="space-y-2">
                  <Label>Socio (opcional)</Label>
                  <Select
                    value={formData.member_id}
                    onValueChange={(v) =>
                      setFormData({
                        ...formData,
                        member_id: v === "__none" ? "" : v,
                        membership_id: "",
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona un socio (opcional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__none">-- Sin socio --</SelectItem>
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
            {formData.member_id ? (
              <div className="space-y-2">
                <Label>Membresía vinculada (opcional)</Label>
                <Select
                  value={formData.membership_id || ""}
                  onValueChange={(v) =>
                    setFormData({
                      ...formData,
                      membership_id: v === "__none" ? "" : v,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una membresía (opcional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none">-- No vincular --</SelectItem>
                    {memberships
                      .filter(
                        (ms) =>
                          ms.member_id === formData.member_id && !ms.deleted
                      )
                      .map((ms) => {
                        const type =
                          (ms as any).membership_type ||
                          mockMembershipTypes.find(
                            (t) => t.id === ms.membership_type_id
                          );
                        return (
                          <SelectItem key={ms.id} value={ms.id}>
                            {type?.name ?? ms.membership_type_id} (
                            {ms.start_date} → {ms.end_date})
                          </SelectItem>
                        );
                      })}
                  </SelectContent>
                </Select>
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Monto (S/) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Fecha *</Label>
                <Input
                  type="date"
                  required
                  value={formData.payment_date}
                  onChange={(e) =>
                    setFormData({ ...formData, payment_date: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Método de Pago *</Label>
              <Select
                value={formData.payment_method}
                onValueChange={(v: any) =>
                  setFormData({ ...formData, payment_method: v })
                }
              >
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
            <div className="space-y-2">
              <Label>Concepto *</Label>
              <Input
                required
                value={formData.concept}
                onChange={(e) =>
                  setFormData({ ...formData, concept: e.target.value })
                }
                placeholder="Ej: Membresía Premium - Mensual"
              />
            </div>
            <div className="space-y-2">
              <Label>Notas</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Guardando..." : "Registrar Pago"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
