"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function NavBar() {
  const { data: session } = useSession();
  const role = (session?.user as any)?.role;

  return (
    <header className="border-b border-neutral-800 bg-neutral-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-wide text-brand-400">
          Conteúdo Exclusivo
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/" className="hover:text-brand-300">Início</Link>
          {session ? (
            <>
              <Link href="/dashboard" className="hover:text-brand-300">Minha área</Link>
              {role === "admin" && <Link href="/admin" className="hover:text-brand-300">Admin</Link>}
              <button onClick={() => signOut({ callbackUrl: "/" })} className="rounded bg-neutral-800 px-3 py-1 hover:bg-neutral-700">
                Sair
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-brand-300">Entrar</Link>
              <Link href="/register" className="rounded bg-brand-600 px-3 py-1 text-white hover:bg-brand-500">Criar conta</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
