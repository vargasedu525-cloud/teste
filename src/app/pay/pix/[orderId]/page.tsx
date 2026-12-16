import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import { generatePixPayload } from "@/lib/pix";
import PixView from "@/components/PixView";

export const dynamic = "force-dynamic";

export default async function PixPayPage({ params }: { params: { orderId: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const order = await prisma.order.findUnique({ where: { id: params.orderId }, include: { content: true } });
  if (!order) return notFound();
  if (order.userId !== (session.user as any).id && (session.user as any).role !== "admin") redirect("/dashboard");

  const pixKey = process.env.PIX_CPF_KEY || "87284120010";
  const merchantName = process.env.PIX_MERCHANT_NAME || "CONTEUDO DIGITAL";
  const merchantCity = process.env.PIX_MERCHANT_CITY || "SAO PAULO";
  const payload = generatePixPayload({
    pixKey,
    merchantName,
    merchantCity,
    amountCents: order.amount,
    txid: order.paymentToken.replace(/[^a-zA-Z0-9]/g, "").slice(0, 25),
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-semibold">Pagamento via PIX</h1>
      <p className="mt-2 text-neutral-300">Pedido: {order.content.title}</p>
      <p className="mt-1 text-lg font-medium">Valor: R$ {(order.amount / 100).toFixed(2)}</p>
      <div className="mt-6 rounded-xl border border-neutral-800 bg-neutral-900 p-6">
        <PixView payload={payload} />
        <p className="mt-4 text-sm text-neutral-400">
          Status atual: <span className="font-medium text-brand-300">{order.status}</span>. Após o pagamento, aguarde a liberação (manual ou confirmação). Seu acesso será liberado na área do cliente.
        </p>
      </div>
    </div>
  );
}
