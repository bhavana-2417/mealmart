import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/server-auth";
import { prisma } from "@/lib/db";
import { cartLinesFromDb, getUserCart } from "@/lib/account-cart";
import { calculateOrderTotals, validateDeliveryAddress } from "@/lib/checkout";
import type { DeliveryAddress, OrderRecord } from "@/lib/cart";
import { toOrderRecord } from "@/lib/order-record";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to view order history." }, { status: 401 });
  const rows = await prisma.order.findMany({ where: { userId: session.user.id }, include: { items: true }, orderBy: { placedAt: "desc" } });
  return NextResponse.json(rows.map(toOrderRecord));
}

export async function POST(request: Request) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to place an account order." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid order request." }, { status: 400 }); }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid order request." }, { status: 400 });
  const data = body as { address?: unknown; paymentMethod?: unknown };
  if (!data.address || typeof data.address !== "object") return NextResponse.json({ error: "Enter a delivery address." }, { status: 400 });
  const address = data.address as DeliveryAddress;
  if (["fullName", "phone", "street", "city", "state", "postalCode", "instructions"].some(key => typeof (address as unknown as Record<string, unknown>)[key] !== "string") || Object.keys(validateDeliveryAddress(address)).length > 0 || address.instructions.length > 140) return NextResponse.json({ error: "Check the delivery address and try again." }, { status: 400 });
  if (data.paymentMethod !== "mock-cod" && data.paymentMethod !== "mock-approved") return NextResponse.json({ error: "Choose a valid mock payment method." }, { status: 400 });
  const cart = await getUserCart(session.user.id);
  const items = cartLinesFromDb(cart);
  if (!cart || !items.length) return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  const totals = calculateOrderTotals(items, cart.couponCode);
  const id = `MM-${randomUUID().replaceAll("-", "").toUpperCase()}`;
  const placedAt = new Date();
  await prisma.$transaction(async tx => {
    await tx.order.create({ data: {
      id, userId: session.user.id, status: "placed", address: JSON.stringify(address), paymentMethod: data.paymentMethod as string,
      couponCode: cart.couponCode, ...totals, placedAt,
      items: { create: items.map(item => ({ id: randomUUID(), menuItemId: item.itemId, restaurantId: item.restaurantId, restaurantName: item.restaurantName, itemName: item.name, unitPrice: item.unitPrice, quantity: item.quantity, choices: JSON.stringify(item.choices) })) },
    } });
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    await tx.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
  });
  const order: OrderRecord = { id, status: "placed", items, address, paymentMethod: data.paymentMethod, couponCode: cart.couponCode, totals, placedAt: placedAt.toISOString() };
  return NextResponse.json(order, { status: 201 });
}
