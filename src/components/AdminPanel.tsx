"use client";
import { useEffect, useState } from "react";

type ContentItem = { id: string; title: string; price: number; isFree: boolean; type: string; fileUrl: string; thumbnail?: string | null };
type OrderItem = { id: string; status: string; paymentMethod?: string | null; amount: number; user: { email: string }; content: { title: string } };

export default function AdminPanel() {
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");
  const [isFree, setIsFree] = useState(false);
  const [type, setType] = useState<"photo" | "video">("photo");
  const [fileUrl, setFileUrl] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [uploading, setUploading] = useState(false);

  async function loadAll() {
    const [cRes, oRes] = await Promise.all([fetch("/api/admin/contents"), fetch("/api/admin/orders")]);
    if (cRes.ok) setContents(await cRes.json());
    if (oRes.ok) setOrders(await oRes.json());
  }

  useEffect(() => { loadAll(); }, []);

  async function uploadFile(file: File, kind: "file" | "thumb") {
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) { alert(data.error || "Erro no upload"); return; }
    if (kind === "file") setFileUrl(data.url);
    else setThumbnail(data.url);
  }

  async function createContent(e: React.FormEvent) {
    e.preventDefault();
    if (!fileUrl.trim()) { alert("Informe a URL do arquivo principal (ou faça upload)."); return; }
    const res = await fetch("/api/admin/contents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, price: Math.round(Number(price) * 100), isFree, type, fileUrl: fileUrl.trim(), thumbnail: thumbnail.trim() }),
    });
    if (!res.ok) { alert("Erro ao criar conteúdo"); return; }
    setTitle(""); setDescription(""); setPrice("0"); setIsFree(false); setFileUrl(""); setThumbnail("");
    loadAll();
  }

  async function removeContent(id: string) {
    if (!confirm("Remover este conteúdo?")) return;
    await fetch(`/api/admin/contents/${id}`, { method: "DELETE" });
    loadAll();
  }

  async function markPaid(id: string) {
    await fetch(`/api/admin/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "paid" }) });
    loadAll();
  }

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-2">
      <section className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
        <h2 className="text-lg font-semibold">Novo conteúdo</h2>
        <form onSubmit={createContent} className="mt-4 space-y-3">
          <input className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2" placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <textarea className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2" placeholder="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="flex items-center gap-2">
            <input id="free" type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} />
            <label htmlFor="free">Gratuito</label>
          </div>
          {!isFree && <input className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2" placeholder="Preço (R$)" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />}
          <select className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2" value={type} onChange={(e) => setType(e.target.value as any)}>
            <option value="photo">Foto</option>
            <option value="video">Vídeo</option>
          </select>
          <div>
            <label className="mb-1 block text-sm text-neutral-400">URL do arquivo principal (obrigatório)</label>
            <input className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" placeholder="https://... ou /uploads/..." value={fileUrl} onChange={(e) => setFileUrl(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-sm text-neutral-400">Upload local (opcional) — salva em /uploads</label>
            <input type="file" onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "file")} />
          </div>
          <div>
            <label className="mb-1 block text-sm text-neutral-400">URL da thumbnail (opcional)</label>
            <input className="w-full rounded border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm" placeholder="https://..." value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm text-neutral-400">Upload thumbnail local (opcional)</label>
            <input type="file" onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0], "thumb")} />
          </div>
          <button disabled={uploading} className="rounded bg-brand-600 px-4 py-2 hover:bg-brand-500 disabled:opacity-50">Salvar conteúdo</button>
        </form>
      </section>

      <section className="space-y-6">
        <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
          <h2 className="text-lg font-semibold">Conteúdos</h2>
          <div className="mt-3 space-y-2">
            {contents.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded border border-neutral-800 p-2 text-sm">
                <span>{c.title} {c.isFree ? "(grátis)" : `(R$ ${(c.price/100).toFixed(2)})`}</span>
                <button onClick={() => removeContent(c.id)} className="text-red-400 hover:text-red-300">Remover</button>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-5">
          <h2 className="text-lg font-semibold">Pedidos</h2>
          <div className="mt-3 space-y-2">
            {orders.map((o) => (
              <div key={o.id} className="rounded border border-neutral-800 p-2 text-sm">
                <p><b>{o.user.email}</b> — {o.content.title}</p>
                <p className="text-neutral-400">{o.paymentMethod} • R$ {(o.amount/100).toFixed(2)} • {o.status}</p>
                {o.status === "pending" && <button onClick={() => markPaid(o.id)} className="mt-2 rounded bg-emerald-700 px-2 py-1 text-xs hover:bg-emerald-600">Marcar pago</button>}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
