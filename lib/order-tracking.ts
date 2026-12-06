import { prisma } from "@/lib/db";
import { getEstimatedDeliveryAt, getSimulatedOrderStatus, ORDER_STATUSES } from "@/lib/order-status";
import type { OrderStatus } from "@/lib/order-status";
export { getEstimatedDeliveryAt, getSimulatedOrderStatus, ORDER_STATUS_LABELS, ORDER_STATUSES } from "@/lib/order-status";
export type { OrderStatus } from "@/lib/order-status";

export async function refreshOrderStatus(order: { id: string; userId: string | null; placedAt: Date; status: string }) {
  const targetStatus = getSimulatedOrderStatus(order.placedAt);
  if (ORDER_STATUSES.includes(targetStatus) && ORDER_STATUSES.indexOf(targetStatus) > ORDER_STATUSES.indexOf(order.status as OrderStatus)) {
    await prisma.order.updateMany({ where: { id: order.id, userId: order.userId, status: order.status }, data: { status: targetStatus } });
  }
  return prisma.order.findUnique({ where: { id: order.id }, include: { items: true } });
}

export function trackingPayload(order: NonNullable<Awaited<ReturnType<typeof refreshOrderStatus>>>) {
  return {
    status: order.status,
    estimatedDeliveryAt: order.status === "delivered" ? null : getEstimatedDeliveryAt(order.placedAt).toISOString(),
    demoTracking: true,
  };
}
