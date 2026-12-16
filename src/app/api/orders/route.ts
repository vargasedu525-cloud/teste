import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import Stripe from "stripe";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const body = await req.json();
  const contentId = String(body.contentId || "");
  const paymentMethod = body.paymentMethod === "stripe" ? "stripe" : "pix";

  const content = await prisma.content.findUnique({ where: { id: contentId } });
  if (!content || content.isFree) return NextResponse.json({ error: "Conteúdo inválido." }, { status: 400 });

  const existing = await prisma.order.findFirst({
    where: { userId: (session.user as any).id, contentId, status: { in: ["paid", "delivered"] } },
  });
  if (existing) return NextResponse.json({ error: "Você já possui este conteúdo." }, { status: 400 });

  const paymentToken = "pay_" + crypto.randomBytes(6).toString("hex");
  const order = await prisma.order.create({
    data: {
      userId: (session.user as any).id,
      contentId,
      amount: content.price,
      status: "pending",
      paymentToken,
      paymentMethod,
    },
  });

  if (paymentMethod === "stripe") {
    const stripeSecret = process.env.STRIPE_SECRET_KEY;
    if (!stripeSecret) return NextResponse.json({ error: "Stripe não configurado." }, { status: 500 });
    const stripe = new Stripe(stripeSecret, { apiVersion: "2024-06-20" });
    const checkout = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?paid=1`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/content/${contentId}?canceled=1`,
      line_items: [{ price_data: { currency: "brl", product_data: { name: content.title }, unit_amount: content.price }, quantity: 1 }],
      metadata: { orderId: order.id },
    });
    await prisma.order.update({ where: { id: order.id }, data: { stripeSessionId: checkout.id } });
    return NextResponse.json({ orderId: order.id, checkoutUrl: checkout.url });
  }

  return NextResponse.json({ orderId: order.id });
}
