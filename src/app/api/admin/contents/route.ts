import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function ensureAdmin() {
  const session = await getServerSession(authOptions);
  if ((session?.user as any)?.role !== "admin") return null;
  return session;
}

export async function GET() {
  if (!(await ensureAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const items = await prisma.content.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  if (!(await ensureAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  const price = Number(body.price || 0);
  const isFree = Boolean(body.isFree);
  const type = body.type === "video" ? "video" : "photo";
  const thumbnail = String(body.thumbnail || "").trim();
  const fileUrl = String(body.fileUrl || "").trim();
  if (!title || !fileUrl) return NextResponse.json({ error: "Título e arquivo são obrigatórios." }, { status: 400 });
  const created = await prisma.content.create({
    data: { title, description: description || null, price: isFree ? 0 : Math.max(0, Math.round(price)), isFree, type, thumbnail: thumbnail || null, fileUrl },
  });
  return NextResponse.json(created);
}
