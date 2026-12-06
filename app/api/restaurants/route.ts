import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { toRestaurant } from "@/lib/catalog-db";

export const runtime = "nodejs";

export async function GET() {
  try {
    const rows = await prisma.restaurant.findMany({ orderBy: { name: "asc" } });
    return NextResponse.json(rows.map(toRestaurant));
  } catch {
    return NextResponse.json({ error: "Restaurant catalog is unavailable." }, { status: 503 });
  }
}
