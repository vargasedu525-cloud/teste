import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if ((session.user as any).role === "admin") redirect("/admin");

  const orders = await prisma.order.findMany({
    where: { userId: (session.user as any).id },
    include: { content: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Minha área</h1>
      <p className="mt-2 text-neutral-400">Olá, {(session.user as any).name || session.user?.email}</p>
      <div className="mt-6 space-y-4">
        {orders.length === 0 && <p className="text-neutral-400">Você ainda não comprou nada.</p>}
        {orders.map((o) => (
          <div key={o.id} className="rounded-lg border border-neutral-800 bg-neutral-900 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">{o.content.title}</p>
                <p className="text-sm text-neutral-400">Status: {o.status} • {o.paymentMethod?.toUpperCase()}</p>
              </div>
              {o.status === "pending" && o.paymentMethod === "pix" && (
                <Link href={`/pay/pix/${o.id}`} className="rounded bg-emerald-700 px-3 py-1 text-sm hover:bg-emerald-600">Ver PIX</Link>
              )}
              {(o.status === "paid" || o.status === "delivered") && (
                <Link href={`/content/${o.contentId}`} className="rounded bg-brand-600 px-3 py-1 text-sm hover:bg-brand-500">Acessar</Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
