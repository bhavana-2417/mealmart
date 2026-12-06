import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/server-auth";
import { prisma } from "@/lib/db";
import { toOrderRecord } from "@/lib/order-record";
import { refreshOrderStatus, trackingPayload } from "@/lib/order-tracking";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const session = await getRequestSession(request.headers);
  const where = session ? { id: orderId, userId: session.user.id } : { id: orderId, userId: null };
  const existing = await prisma.order.findFirst({ where, include: { items: true } });
  if (!existing) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const order = await refreshOrderStatus(existing);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ order: toOrderRecord(order), tracking: trackingPayload(order) });
}
