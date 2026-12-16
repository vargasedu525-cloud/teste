"use client";
import { useSession } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";

export default function BuyBox({ contentId, isFree, hasAccess }: { contentId: string; isFree: boolean; hasAccess: boolean }) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (isFree || hasAccess) {
    return <p className="text-emerald-400">Acesso liberado.</p>;
  }
  if (!session) {
    return <Link href="/login" className="inline-block rounded bg-brand-600 px-4 py-2 hover:bg-brand-500">Entrar para comprar</Link>;
  }

  async function createOrder(method: "pix" | "stripe") {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentId, paymentMethod: method }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao criar pedido");
      if (method === "pix") {
        window.location.href = `/pay/pix/${data.orderId}`;
      } else {
        window.location.href = data.checkoutUrl;
      }
    } catch (e: any) {
      setError(e.message || "Erro");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      {error && <p className="text-sm text-red-400">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button disabled={loading} onClick={() => createOrder("pix")} className="rounded bg-emerald-700 px-4 py-2 hover:bg-emerald-600 disabled:opacity-50">
          Pagar com PIX
        </button>
        <button disabled={loading} onClick={() => createOrder("stripe")} className="rounded bg-indigo-600 px-4 py-2 hover:bg-indigo-500 disabled:opacity-50">
          Pagar com Cartão (internacional)
        </button>
      </div>
    </div>
  );
}
