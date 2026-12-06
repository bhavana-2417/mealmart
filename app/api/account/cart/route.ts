import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/server-auth";
import { cartLinesFromDb, getUserCart, saveUserCart, validateIncomingCart } from "@/lib/account-cart";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to use account cart sync." }, { status: 401 });
  const cart = await getUserCart(session.user.id);
  return NextResponse.json({ items: cartLinesFromDb(cart), couponCode: cart?.couponCode ?? null });
}

async function save(request: Request, merge: boolean) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to save your cart." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid cart data." }, { status: 400 }); }
  const parsed = await validateIncomingCart(body);
  if (!parsed.lines) return NextResponse.json({ error: "One or more cart items are invalid or no longer available." }, { status: 400 });
  const result = await saveUserCart(session.user.id, parsed.lines, parsed.couponCode, merge);
  return NextResponse.json({ items: cartLinesFromDb(result.cart), couponCode: result.couponCode });
}

export async function PUT(request: Request) { return save(request, false); }
export async function POST(request: Request) { return save(request, true); }
