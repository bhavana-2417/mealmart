import { randomUUID } from "node:crypto";
import type { Prisma } from "@prisma/client";
import type { CartItem } from "@/lib/cart";
import { findCoupon } from "@/lib/checkout";
import { prisma } from "@/lib/db";

const menuInclude = { restaurant: true } satisfies Prisma.MenuItemInclude;
const cartInclude = { items: { include: { menuItem: { include: menuInclude } } } } satisfies Prisma.CartInclude;
type DbCart = Prisma.CartGetPayload<{ include: typeof cartInclude }>;

function strings(value: string | null) {
  if (!value) return [] as { name: string; price: number }[];
  try { const result: unknown = JSON.parse(value); return Array.isArray(result) ? result.filter(item => item && typeof item.name === "string" && Number.isFinite(item.price)) as { name: string; price: number }[] : []; }
  catch { return [] as { name: string; price: number }[]; }
}

export function cartLinesFromDb(cart: DbCart | null): CartItem[] {
  return (cart?.items ?? []).map(line => {
    const choices = JSON.parse(line.choices) as string[];
    return { key: line.lineKey, restaurantId: line.restaurantId, restaurantName: line.restaurantName, itemId: line.menuItemId, name: line.itemName, unitPrice: line.unitPrice, quantity: line.quantity, choices };
  });
}

type Candidate = { itemId?: unknown; restaurantId?: unknown; choices?: unknown; quantity?: unknown };
export async function resolveCartLines(value: unknown): Promise<CartItem[] | null> {
  if (!Array.isArray(value) || value.length > 80) return null;
  const output: CartItem[] = [];
  for (const candidate of value as Candidate[]) {
    if (!candidate || typeof candidate.itemId !== "string" || typeof candidate.restaurantId !== "string" || !Number.isInteger(candidate.quantity) || Number(candidate.quantity) < 1 || Number(candidate.quantity) > 50 || !Array.isArray(candidate.choices) || candidate.choices.length > 12 || candidate.choices.some(choice => typeof choice !== "string")) return null;
    const product = await prisma.menuItem.findUnique({ where: { id: candidate.itemId }, include: { restaurant: true } });
    if (!product || product.restaurantId !== candidate.restaurantId) return null;
    const choices = [...new Set(candidate.choices as string[])];
    const sizes = strings(product.sizes);
    const addOns = strings(product.addOns);
    const selectedSize = choices.filter(choice => sizes.some(size => size.name === choice));
    const selectedAddOns = choices.filter(choice => addOns.some(addOn => addOn.name === choice));
    if (selectedSize.length > 1 || choices.some(choice => !sizes.some(size => size.name === choice) && !addOns.some(addOn => addOn.name === choice))) return null;
    const unitPrice = product.price + (sizes.find(size => size.name === selectedSize[0])?.price ?? 0) + selectedAddOns.reduce((sum, choice) => sum + (addOns.find(item => item.name === choice)?.price ?? 0), 0);
    const key = `${product.restaurantId}:${product.id}:${[...choices].sort().join("|")}`;
    const existing = output.find(item => item.key === key);
    if (existing) existing.quantity += Number(candidate.quantity);
    else output.push({ key, restaurantId: product.restaurantId, restaurantName: product.restaurant.name, itemId: product.id, name: product.name, unitPrice, quantity: Number(candidate.quantity), choices });
  }
  if (output.some(item => item.quantity > 50)) return null;
  return output;
}

export async function getUserCart(userId: string) {
  return prisma.cart.findUnique({ where: { userId }, include: cartInclude });
}

export async function saveUserCart(userId: string, inputLines: CartItem[], couponValue: unknown, merge: boolean) {
  const existing = await getUserCart(userId);
  const current = cartLinesFromDb(existing);
  const merged = merge ? [...current] : [];
  for (const line of inputLines) {
    const match = merged.find(item => item.key === line.key);
    if (match) match.quantity = merge ? Math.max(match.quantity, line.quantity) : line.quantity;
    else merged.push(line);
  }
  const subtotal = merged.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const candidateCode = typeof couponValue === "string" ? couponValue.trim().toUpperCase() : "";
  const coupon = findCoupon(candidateCode);
  const couponCode = coupon && subtotal >= coupon.minimum ? coupon.code : null;
  await prisma.$transaction(async tx => {
    const cart = await tx.cart.upsert({ where: { userId }, update: { couponCode }, create: { id: randomUUID(), userId, couponCode } });
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    if (merged.length) await tx.cartItem.createMany({ data: merged.map(line => ({ id: randomUUID(), cartId: cart.id, menuItemId: line.itemId, restaurantId: line.restaurantId, restaurantName: line.restaurantName, itemName: line.name, unitPrice: line.unitPrice, quantity: line.quantity, choices: JSON.stringify(line.choices), lineKey: line.key })) });
  });
  return { cart: await getUserCart(userId), couponCode };
}

export async function validateIncomingCart(value: unknown) {
  if (!value || typeof value !== "object") return { lines: null, couponCode: null };
  const request = value as { items?: unknown; couponCode?: unknown };
  return { lines: await resolveCartLines(request.items), couponCode: request.couponCode };
}

