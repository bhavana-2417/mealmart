import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/server-auth";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to view your account." }, { status: 401 });
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, name: true, email: true, createdAt: true } });
  return user ? NextResponse.json(user) : NextResponse.json({ error: "Account not found." }, { status: 404 });
}

export async function PATCH(request: Request) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to update your account." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!body || typeof body !== "object" || !("name" in body) || typeof body.name !== "string") return NextResponse.json({ error: "Enter a valid name." }, { status: 400 });
  const name = body.name.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80) return NextResponse.json({ error: "Name must be between 2 and 80 characters." }, { status: 400 });
  const user = await prisma.user.update({ where: { id: session.user.id }, data: { name }, select: { id: true, name: true, email: true } });
  return NextResponse.json(user);
}
