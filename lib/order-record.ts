import type { Prisma } from "@prisma/client";
import type { DeliveryAddress, OrderRecord } from "@/lib/cart";

export type OrderWithItems = Prisma.OrderGetPayload<{ include: { items: true } }>;

function parseObject<T>(value: string, fallback: T): T {
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

export function toOrderRecord(row: OrderWithItems): OrderRecord {
  return {
    id: row.id,
    status: row.status,
    items: row.items.map(item => {
      const choices = parseObject<string[]>(item.choices, []);
      return { key: `${item.restaurantId}:${item.menuItemId ?? item.id}:${[...choices].sort().join("|")}`, restaurantId: item.restaurantId, restaurantName: item.restaurantName, itemId: item.menuItemId ?? item.id, name: item.itemName, unitPrice: item.unitPrice, quantity: item.quantity, choices };
    }),
    address: parseObject<DeliveryAddress>(row.address, { fullName: "", phone: "", street: "", city: "", state: "", postalCode: "", instructions: "" }),
    paymentMethod: row.paymentMethod === "mock-approved" ? "mock-approved" : "mock-cod",
    couponCode: row.couponCode,
    totals: { subtotal: row.subtotal, deliveryFee: row.deliveryFee, taxes: row.taxes, discount: row.discount, total: row.total },
    placedAt: row.placedAt.toISOString(),
  };
}
