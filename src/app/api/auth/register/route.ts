import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").toLowerCase().trim();
    const password = String(body.password || "");
    const name = String(body.name || "").trim();

    if (!email || password.length < 6) {
      return NextResponse.json({ error: "Email e senha (mín. 6) são obrigatórios." }, { status: 400 });
    }

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return NextResponse.json({ error: "Email já cadastrado." }, { status: 409 });

    const hash = await bcrypt.hash(password, 10);
    await prisma.user.create({ data: { email, password: hash, name: name || null } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Erro ao registrar." }, { status: 500 });
  }
}
