"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Heart, Trash2 } from "lucide-react";
import { CartButton } from "@/components/cart/cart-button";
import { AccountNavigation } from "@/components/auth/account-navigation";
import type { Recipe } from "@/lib/recipes";

export function SavedRecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  useEffect(() => { fetch("/api/account/recipes").then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error); setRecipes(data as Recipe[]); }).catch(cause => setError(cause instanceof Error ? cause.message : "Could not load saved recipes.")).finally(() => setReady(true)); }, []);
  async function remove(recipe: Recipe) {
    const response = await fetch(`/api/account/recipes?name=${encodeURIComponent(recipe.name)}`, { method: "DELETE" });
    if (!response.ok) { setError("Could not remove that saved recipe."); return; }
    setRecipes(current => current.filter(item => item.name.toLowerCase() !== recipe.name.toLowerCase()));
  }
  return <main className="min-h-screen bg-[#fbf8f1]"><header className="mx-auto flex max-w-[950px] items-center justify-between px-5 py-5 md:px-9"><Link href="/" className="font-black tracking-[-1px]">meal<span className="text-[#ed6a43]">mart</span></Link><div className="flex items-center gap-3"><CartButton/><AccountNavigation/></div></header><div className="mx-auto max-w-[950px] px-5 pb-16 md:px-9"><Link href="/account" className="inline-flex items-center gap-2 text-xs font-semibold text-[#64775b]"><ArrowLeft size={14}/> Account</Link><p className="mt-5 text-[10px] font-bold uppercase tracking-[1.5px] text-[#ed6a43]">Your kitchen collection</p><h1 className="serif mt-1 text-4xl">Saved recipes</h1>{error && <p role="alert" className="mt-4 rounded-xl bg-[#fff2ed] p-3 text-xs text-[#a34f3c]">{error}</p>}{!ready ? <div role="status" className="mt-6 h-44 animate-pulse rounded-2xl bg-[#eee8dd]"/> : recipes.length === 0 ? <section className="mt-6 rounded-[24px] border border-dashed border-[#ddd4c5] bg-white px-5 py-12 text-center"><Heart className="mx-auto text-[#ed6a43]"/><h2 className="serif mt-3 text-2xl">Nothing saved just yet</h2><p className="mt-2 text-sm text-[#858378]">Save a recipe from the assistant and it will be ready here.</p><Link href="/recipes" className="mt-4 inline-block rounded-full bg-[#64775b] px-5 py-3 text-xs font-bold text-white">Open Recipe Assistant</Link></section> : <div className="mt-6 space-y-3">{recipes.map(recipe => <article key={recipe.name} className="flex flex-col justify-between gap-4 rounded-[22px] border border-[#eee8dd] bg-white p-5 sm:flex-row sm:items-center"><div><span className="rounded-full bg-[#edf1e8] px-2.5 py-1 text-[10px] font-bold text-[#64775b]">{recipe.cuisine}</span><h2 className="serif mt-2 text-2xl">{recipe.name}</h2><p className="mt-1 text-xs text-[#858378]">{recipe.prepMinutes + recipe.cookMinutes} minutes · {recipe.servings} servings · {recipe.ingredients.length} ingredients</p><p className="mt-2 max-w-2xl text-xs leading-5 text-[#77786e]">{recipe.description}</p></div><div className="flex shrink-0 gap-2"><Link href="/recipes" className="rounded-full border border-[#dce3d5] px-4 py-2.5 text-xs font-bold text-[#64775b]">Generate recipes</Link><button type="button" onClick={() => void remove(recipe)} aria-label={`Remove ${recipe.name} from saved recipes`} className="grid h-9 w-9 place-items-center rounded-full bg-[#fff2ed] text-[#a34f3c]"><Trash2 size={15}/></button></div></article>)}</div>}</div></main>;
}
