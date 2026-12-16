import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const contents = await prisma.content.findMany({ orderBy: { createdAt: "desc" } });
  const freeItems = contents.filter((c) => c.isFree);
  const paidItems = contents.filter((c) => !c.isFree);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <section className="rounded-2xl border border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-8 md:p-12">
        <p className="text-sm uppercase tracking-widest text-brand-300">Acesso exclusivo</p>
        <h1 className="mt-3 text-3xl font-bold md:text-5xl">Conteúdos premium, direto com a criadora</h1>
        <p className="mt-4 max-w-2xl text-neutral-300">
          Assine o acesso aos packs e vídeos exclusivos. Amostras gratuitas disponíveis abaixo.
        </p>
        <div className="mt-6 flex gap-3">
          <a href="#amostras" className="rounded bg-brand-600 px-5 py-2.5 font-medium hover:bg-brand-500">Ver amostras</a>
          <a href="#catalogo" className="rounded border border-neutral-700 px-5 py-2.5 hover:bg-neutral-900">Ver catálogo</a>
        </div>
      </section>

      <section id="amostras" className="mt-12">
        <h2 className="text-2xl font-semibold">Amostras grátis</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {freeItems.length === 0 && <p className="text-neutral-400">Nenhuma amostra no momento.</p>}
          {freeItems.map((c) => (
            <Link key={c.id} href={`/content/${c.id}`} className="rounded-xl border border-neutral-800 bg-neutral-900 p-4 hover:border-brand-700">
              <div className="aspect-video overflow-hidden rounded bg-neutral-800">
                {c.thumbnail ? <img src={c.thumbnail} alt={c.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-neutral-500">Sem preview</div>}
              </div>
              <h3 className="mt-3 font-medium">{c.title}</h3>
              <p className="text-sm text-brand-300">Grátis</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="catalogo" className="mt-12">
        <h2 className="text-2xl font-semibold">Catálogo</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paidItems.length === 0 && <p className="text-neutral-400">Nenhum conteúdo pago cadastrado.</p>}
          {paidItems.map((c) => (
            <Link key={c.id} href={`/content/${c.id}`} className="rounded-xl border border-neutral-800 bg-neutral-900 p-4 hover:border-brand-700">
              <div className="aspect-video overflow-hidden rounded bg-neutral-800">
                {c.thumbnail ? (
                  <img src={c.thumbnail} alt={c.title} className="h-full w-full object-cover blur-sm" />
                ) : (
                  <div className="flex h-full items-center justify-center text-neutral-500">Preview indisponível</div>
                )}
              </div>
              <h3 className="mt-3 font-medium">{c.title}</h3>
              <p className="text-sm text-neutral-300">R$ {(c.price / 100).toFixed(2)}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
