import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/server-auth";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to update saved addresses." }, { status: 401 });
  const { id } = await context.params;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!body || typeof body !== "object" || !("isDefault" in body) || typeof body.isDefault !== "boolean") return NextResponse.json({ error: "Choose a valid default address." }, { status: 400 });
  const owned = await prisma.address.findFirst({ where: { id, userId: session.user.id }, select: { id: true } });
  if (!owned) return NextResponse.json({ error: "Address not found." }, { status: 404 });
  const address = await prisma.$transaction(async tx => {
    if (body.isDefault) await tx.address.updateMany({ where: { userId: session.user.id }, data: { isDefault: false } });
    return tx.address.update({ where: { id }, data: { isDefault: body.isDefault as boolean } });
  });
  return NextResponse.json(address);
}

export async function DELETE(request: Request, context: Context) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to remove saved addresses." }, { status: 401 });
  const { id } = await context.params;
  const existing = await prisma.address.findFirst({ where: { id, userId: session.user.id } });
  if (!existing) return NextResponse.json({ error: "Address not found." }, { status: 404 });
  await prisma.address.delete({ where: { id } });
  if (existing.isDefault) {
    const replacement = await prisma.address.findFirst({ where: { userId: session.user.id }, orderBy: { createdAt: "desc" } });
    if (replacement) await prisma.address.update({ where: { id: replacement.id }, data: { isDefault: true } });
  }
  return NextResponse.json({ ok: true });
}
