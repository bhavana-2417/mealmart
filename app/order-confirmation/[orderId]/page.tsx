import { OrderConfirmation } from "@/components/checkout/order-confirmation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toOrderRecord } from "@/lib/order-record";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationRoute({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  const saved = await prisma.order.findFirst({ where: session ? { id: orderId, userId: session.user.id } : { id: orderId, userId: null }, include: { items: true } });
  return <OrderConfirmation orderId={orderId} initialOrder={saved ? toOrderRecord(saved) : null}/>;
}
