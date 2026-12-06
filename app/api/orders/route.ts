import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { calculateOrderTotals, findCoupon, validateDeliveryAddress } from "@/lib/checkout";
import { resolveCartLines } from "@/lib/account-cart";
import { prisma } from "@/lib/db";
import { toOrderRecord } from "@/lib/order-record";
import type { DeliveryAddress } from "@/lib/cart";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (await auth.api.getSession({ headers: request.headers })) return NextResponse.json({ error: "Use your account checkout to place this order." }, { status: 400 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid order request." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid order request." }, { status: 400 });
  const data = body as { address?: unknown; paymentMethod?: unknown; items?: unknown; couponCode?: unknown };
  if (!data.address || typeof data.address !== "object") return NextResponse.json({ error: "Enter a delivery address." }, { status: 400 });
  const address = data.address as DeliveryAddress;
  if (["fullName", "phone", "street", "city", "state", "postalCode", "instructions"].some(key => typeof (address as unknown as Record<string, unknown>)[key] !== "string") || Object.keys(validateDeliveryAddress(address)).length > 0 || address.instructions.length > 140) return NextResponse.json({ error: "Check the delivery address and try again." }, { status: 400 });
  if (data.paymentMethod !== "mock-cod" && data.paymentMethod !== "mock-approved") return NextResponse.json({ error: "Choose a valid mock payment method." }, { status: 400 });
  const items = await resolveCartLines(data.items);
  if (!items?.length) return NextResponse.json({ error: "Your cart is empty or contains unavailable items." }, { status: 400 });
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const requestedCoupon = typeof data.couponCode === "string" && data.couponCode ? findCoupon(data.couponCode) : null;
  if (data.couponCode && (!requestedCoupon || subtotal < requestedCoupon.minimum)) return NextResponse.json({ error: "That coupon is no longer valid for this order." }, { status: 400 });
  const couponCode = requestedCoupon?.code ?? null;
  const totals = calculateOrderTotals(items, couponCode);
  const id = `MM-${randomUUID().replaceAll("-", "").toUpperCase()}`;
  const placedAt = new Date();
  const saved = await prisma.order.create({ data: {
    id, userId: null, status: "placed", address: JSON.stringify(address), paymentMethod: data.paymentMethod,
    couponCode, ...totals, placedAt,
    items: { create: items.map(item => ({ id: randomUUID(), menuItemId: item.itemId, restaurantId: item.restaurantId, restaurantName: item.restaurantName, itemName: item.name, unitPrice: item.unitPrice, quantity: item.quantity, choices: JSON.stringify(item.choices) })) },
  }, include: { items: true } });
  return NextResponse.json(toOrderRecord(saved), { status: 201 });
}
