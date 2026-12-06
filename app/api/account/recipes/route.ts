import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/server-auth";
import { prisma } from "@/lib/db";
import { validateRecipes, type Recipe } from "@/lib/recipes";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to view saved recipes." }, { status: 401 });
  const rows = await prisma.savedRecipe.findMany({ where: { userId: session.user.id }, orderBy: { updatedAt: "desc" } });
  return NextResponse.json(rows.flatMap(row => { try { return [JSON.parse(row.recipe) as Recipe]; } catch { return []; } }));
}

export async function POST(request: Request) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to save recipes." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid recipe." }, { status: 400 }); }
  const submitted = body && typeof body === "object" && "recipes" in body ? (body as { recipes: unknown }).recipes : body && typeof body === "object" && "recipe" in body ? [(body as { recipe: unknown }).recipe] : null;
  if (!Array.isArray(submitted) || submitted.length < 1 || submitted.length > 100) return NextResponse.json({ error: "Submit between 1 and 100 valid recipes." }, { status: 400 });
  const values: Recipe[] = [];
  for (const recipe of submitted) {
    const validated = recipe && typeof recipe === "object" && "servings" in recipe ? validateRecipes([recipe], Number((recipe as { servings: unknown }).servings)) : null;
    if (!validated) return NextResponse.json({ error: "Recipe data is incomplete or invalid." }, { status: 400 });
    values.push(validated[0]);
  }
  await prisma.$transaction(values.map(value => prisma.savedRecipe.upsert({
    where: { userId_name: { userId: session.user.id, name: value.name.toLowerCase() } },
    update: { recipe: JSON.stringify(value) },
    create: { id: randomUUID(), userId: session.user.id, name: value.name.toLowerCase(), recipe: JSON.stringify(value) },
  })));
  const rows = await prisma.savedRecipe.findMany({ where: { userId: session.user.id }, orderBy: { updatedAt: "desc" } });
  return NextResponse.json({ recipes: rows.flatMap(row => { try { return [JSON.parse(row.recipe) as Recipe]; } catch { return []; } }) }, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await getRequestSession(request.headers);
  if (!session) return NextResponse.json({ error: "Sign in to remove saved recipes." }, { status: 401 });
  const name = new URL(request.url).searchParams.get("name")?.trim().toLowerCase();
  if (!name || name.length > 90) return NextResponse.json({ error: "Choose a valid saved recipe." }, { status: 400 });
  await prisma.savedRecipe.deleteMany({ where: { userId: session.user.id, name } });
  return NextResponse.json({ ok: true });
}
