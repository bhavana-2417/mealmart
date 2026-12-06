export const ORDER_STATUSES = ["placed", "confirmed", "preparing", "out-for-delivery", "delivered"] as const;
export type OrderStatus = typeof ORDER_STATUSES[number];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  placed: "Order placed",
  confirmed: "Confirmed",
  preparing: "Preparing",
  "out-for-delivery": "Out for delivery",
  delivered: "Delivered",
};

const DEMO_STATUS_AT_SECONDS = [0, 12, 35, 70, 120];
const ESTIMATED_DELIVERY_MINUTES = 35;

export function getSimulatedOrderStatus(placedAt: Date | string, now = Date.now()): OrderStatus {
  const elapsedSeconds = Math.max(0, (now - new Date(placedAt).getTime()) / 1000);
  let index = 0;
  for (let step = 1; step < DEMO_STATUS_AT_SECONDS.length; step += 1) {
    if (elapsedSeconds >= DEMO_STATUS_AT_SECONDS[step]) index = step;
  }
  return ORDER_STATUSES[index];
}

export function getEstimatedDeliveryAt(placedAt: Date | string) {
  return new Date(new Date(placedAt).getTime() + ESTIMATED_DELIVERY_MINUTES * 60_000);
}
