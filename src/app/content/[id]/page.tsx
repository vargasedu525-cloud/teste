import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import BuyBox from "@/components/BuyBox";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ContentPage({ params }: { params: { id: string } }) {
  const content = await prisma.content.findUnique({ where: { id: params.id } });
  if (!content) return notFound();

  const session = await getServerSession(authOptions);
  let hasAccess = content.isFree;

  if (session?.user && (session.user as any).id && !content.isFree) {
    const paid = await prisma.order.findFirst({
      where: {
        userId: (session.user as any).id,
        contentId: content.id,
        status: { in: ["paid", "delivered"] },
      },
    });
    hasAccess = !!paid;
  }
  if ((session?.user as any)?.role === "admin") hasAccess = true;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900">
          {hasAccess ? (
            content.type === "video" ? (
              <video controls className="w-full" src={content.fileUrl} />
            ) : (
              <img src={content.fileUrl} alt={content.title} className="w-full object-cover" />
            )
          ) : (
            <div className="relative">
              {content.thumbnail && <img src={content.thumbnail} alt={content.title} className="w-full blur-lg" />}
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm">Conteúdo bloqueado. Compre para acessar.</div>
            </div>
          )}
        </div>
        <div>
          <p className="text-sm text-brand-300">{content.isFree ? "Amostra grátis" : "Conteúdo pago"}</p>
          <h1 className="mt-2 text-3xl font-bold">{content.title}</h1>
          <p className="mt-4 text-neutral-300">{content.description || "Sem descrição."}</p>
          {!content.isFree && (
            <p className="mt-4 text-xl font-semibold">R$ {(content.price / 100).toFixed(2)}</p>
          )}
          <div className="mt-6">
            <BuyBox contentId={content.id} isFree={content.isFree} hasAccess={hasAccess} />
          </div>
        </div>
      </div>
    </div>
  );
}
