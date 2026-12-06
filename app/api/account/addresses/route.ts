import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/server-auth";
import { prisma } from "@/lib/db";
import { validateDeliveryAddress } from "@/lib/checkout";
import type { DeliveryAddress } from "@/lib/cart";

export const runtime = "nodejs";

function parseAddress(value: unknown): (DeliveryAddress & { label: string; isDefault?: boolean }) | null {
  if (!value || typeof value !== "object") return null;
  const data = value as Record<string, unknown>;
  const fields = ["fullName", "phone", "street", "city", "state", "postalCode", "instructions"] as const;
  if (fields.some(field => typeof data[field] !== "string")) return null;
  const address = Object.fromEntries(fields.map(field => [field, (data[field] as string).trim()])) as DeliveryAddress;
  if (Object.keys(validateDeliveryAddress(address)).length > 0 || address.instructions.length > 140) return null;
  const label = typeof data.label === "string" ? data.label.trim().slice(0, 30) : "Home";
  return { ...address, label: label || "Home", isDefault: data.isDefault === true };
}

export async function GET(request: Request) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to view saved addresses." }, { status: 401 });
  const addresses = await prisma.address.findMany({ where: { userId: session.user.id }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  return NextResponse.json(addresses);
}

export async function POST(request: Request) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to save an address." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid address." }, { status: 400 }); }
  const address = parseAddress(body);
  if (!address) return NextResponse.json({ error: "Check the address details and try again." }, { status: 400 });
  const count = await prisma.address.count({ where: { userId: session.user.id } });
  const isDefault = address.isDefault || count === 0;
  const created = await prisma.$transaction(async tx => {
    if (isDefault) await tx.address.updateMany({ where: { userId: session.user.id }, data: { isDefault: false } });
    return tx.address.create({ data: { id: randomUUID(), userId: session.user.id, ...address, isDefault } });
  });
  return NextResponse.json(created, { status: 201 });
}
