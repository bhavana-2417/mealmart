import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SavedRecipesPage } from "@/components/account/saved-recipes-page";

export const metadata: Metadata = { title: "Saved recipes | MealMart" };
export const dynamic = "force-dynamic";
export default async function AccountRecipesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/signin?callbackURL=/account/recipes");
  return <SavedRecipesPage/>;
}
