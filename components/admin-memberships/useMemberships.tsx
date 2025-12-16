"use client";

import { useEffect, useState } from "react";
import type { Member } from "@/lib/types";

type Membership = any;

export function useMemberships() {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [mRes, membersRes] = await Promise.all([
          fetch("/api/memberships", { cache: "no-store" }),
          fetch("/api/members", { cache: "no-store" }),
        ]);
        if (!mRes.ok) throw new Error(`Memberships HTTP ${mRes.status}`);
        if (!membersRes.ok)
          throw new Error(`Members HTTP ${membersRes.status}`);
        const mJson = await mRes.json();
        const membersJson = await membersRes.json();
        if (!mJson.success)
          throw new Error(mJson.message || "Failed to load memberships");
        if (!membersJson.success)
          throw new Error(membersJson.message || "Failed to load members");
        if (mounted) {
          setMemberships(mJson.data || []);
          setMembers(membersJson.data || []);
        }
      } catch (e: any) {
        if (mounted) setError(e?.message || "Error cargando datos");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, []);

  async function createMembership(payload: Record<string, any>) {
    setSubmitting(true);
    setError(null);
    try {
      // Crear la membresía primero
      const res = await fetch("/api/memberships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: payload.member_id,
          membership_type_id: payload.membership_type_id,
          start_date: payload.start_date,
          end_date: payload.end_date,
          status: payload.status,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || "Failed to create membership");
      
      const membership = json.data;
      setMemberships((prev) => [membership, ...prev]);

      // Si se solicita crear pago, crear el pago también
      if (payload.createPayment && payload.paymentData) {
        try {
          const paymentRes = await fetch("/api/payments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...payload.paymentData,
              member_id: payload.member_id,
              membership_id: membership.id,
            }),
          });
          
          if (!paymentRes.ok) {
            console.warn("Membership created but payment failed:", await paymentRes.text());
            // No lanzamos error aquí porque la membresía ya se creó
          }
        } catch (paymentError) {
          console.warn("Membership created but payment creation failed:", paymentError);
          // No lanzamos error aquí porque la membresía ya se creó
        }
      }

      return membership;
    } catch (e: any) {
      setError(e?.message || "Error creando membresía");
      throw e;
    } finally {
      setSubmitting(false);
    }
  }

  async function updateMembership(id: string, data: Record<string, any>) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/memberships/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || "Failed to update");
      setMemberships((prev) =>
        prev.map((m) => (m.id === id ? { ...m, ...json.data } : m))
      );
      return json.data;
    } catch (e: any) {
      setError(e?.message || "Error al actualizar");
      throw e;
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteMembership(id: string) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/memberships/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || "Failed to delete");
      setMemberships((prev) => prev.filter((m) => m.id !== id));
      return json.data;
    } catch (e: any) {
      setError(e?.message || "Error al eliminar");
      throw e;
    } finally {
      setSubmitting(false);
    }
  }

  async function renewMembership(id: string, extraDays: number) {
    setSubmitting(true);
    setError(null);
    try {
      const current = memberships.find((m) => m.id === id);
      const currentEnd = current?.end_date
        ? new Date(current.end_date)
        : new Date();
      const newEnd = new Date(
        currentEnd.getTime() + extraDays * 24 * 60 * 60 * 1000
      );
      const res = await fetch(`/api/memberships/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          end_date: newEnd.toISOString().split("T")[0],
          status: "active",
          renewal_count: (current?.renewal_count || 0) + 1,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!json.success) throw new Error(json.message || "Failed to renew");
      setMemberships((prev) =>
        prev.map((m) => (m.id === id ? { ...m, ...json.data } : m))
      );
      return json.data;
    } catch (e: any) {
      setError(e?.message || "Error al renovar");
      throw e;
    } finally {
      setSubmitting(false);
    }
  }

  return {
    memberships,
    members,
    loading,
    submitting,
    error,
    createMembership,
    updateMembership,
    deleteMembership,
    renewMembership,
  };
}

export default useMemberships;
