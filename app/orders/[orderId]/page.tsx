import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { toOrderRecord } from "@/lib/order-record";
import { refreshOrderStatus } from "@/lib/order-tracking";
import { OrderTracker } from "@/components/orders/order-tracker";

export const metadata: Metadata = { title: "Track order | MealMart" };
export const dynamic = "force-dynamic";

export default async function OrderTrackingPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  const where = session ? { id: orderId, userId: session.user.id } : { id: orderId, userId: null };
  const existing = await prisma.order.findFirst({ where, include: { items: true } });
  if (!existing) notFound();
  const order = await refreshOrderStatus(existing);
  if (!order) notFound();
  return <OrderTracker initialOrder={toOrderRecord(order)} isGuest={order.userId === null}/>;
}
