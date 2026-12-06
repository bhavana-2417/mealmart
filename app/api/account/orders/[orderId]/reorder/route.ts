import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/server-auth";
import { prisma } from "@/lib/db";
import { resolveCartLines, saveUserCart } from "@/lib/account-cart";

export const runtime = "nodejs";

function parseChoices(value: string) {
  try { const parsed: unknown = JSON.parse(value); return Array.isArray(parsed) && parsed.every(choice => typeof choice === "string") ? parsed as string[] : []; }
  catch { return []; }
}

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to reorder." }, { status: 401 });
  const { orderId } = await params;
  const order = await prisma.order.findFirst({ where: { id: orderId, userId: session.user.id }, include: { items: true } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const available = [];
  let unavailable = 0;
  for (const item of order.items) {
    if (!item.menuItemId) { unavailable += 1; continue; }
    const line = await resolveCartLines([{ itemId: item.menuItemId, restaurantId: item.restaurantId, choices: parseChoices(item.choices), quantity: item.quantity }]);
    if (!line?.length) { unavailable += 1; continue; }
    available.push(...line);
  }
  if (!available.length) return NextResponse.json({ error: "None of the items from this order are currently available.", unavailable }, { status: 409 });
  await saveUserCart(session.user.id, available, null, true);
  return NextResponse.json({ added: available.reduce((sum, item) => sum + item.quantity, 0), unavailable });
}
