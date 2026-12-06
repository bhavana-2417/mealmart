import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/server-auth";
import { prisma } from "@/lib/db";
import { toOrderRecord } from "@/lib/order-record";
import { refreshOrderStatus, trackingPayload } from "@/lib/order-tracking";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to track this order." }, { status: 401 });
  const { orderId } = await params;
  const existing = await prisma.order.findFirst({ where: { id: orderId, userId: session.user.id }, include: { items: true } });
  if (!existing) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const order = await refreshOrderStatus(existing);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ order: toOrderRecord(order), tracking: trackingPayload(order) });
}
