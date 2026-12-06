"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, Check, ChefHat, Clock3, Heart, Plus, Search, Sparkles, X } from "lucide-react";
import { CartButton } from "@/components/cart/cart-button";
import { AccountNavigation } from "@/components/auth/account-navigation";
import { authClient } from "@/lib/auth-client";
import { useCart } from "@/components/cart/cart-provider";
import { menuByRestaurant, type MenuItem } from "@/lib/menu";
import { restaurants } from "@/lib/restaurants";
import { dietaryOptions, recipeCuisines, type Recipe, type RecipeRequest } from "@/lib/recipes";

const suggestions = ["Tomatoes", "Potatoes", "Paneer", "Spinach", "Chickpeas", "Rice", "Mushrooms", "Eggs", "Bell pepper", "Pasta"];
const photos = ["photo-1547592180-85f173990554", "photo-1546069901-ba9599a7e63c", "photo-1473093295043-cdd812d0e601", "photo-1565299624946-b28f40a0ae38"];
const imageFor = (recipe: Recipe, index: number) => `https://images.unsplash.com/${photos[index % photos.length]}?auto=format&fit=crop&w=900&q=82`;
type Match = { ingredient: string; item: MenuItem; restaurantId: string; restaurantName: string };

export function RecipeAssistant() {
  const { addItem } = useCart();
  const { data: session, isPending: authPending } = authClient.useSession();
  const userId = session?.user.id;
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [cuisine, setCuisine] = useState("Any");
  const [maxTime, setMaxTime] = useState(40);
  const [servings, setServings] = useState(2);
  const [dietary, setDietary] = useState("No preference");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [source, setSource] = useState<"demo" | "ai" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [query, setQuery] = useState("");
  const [added, setAdded] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem("mealmart-favorite-recipes-v1") || "[]");
      setFavorites(Array.isArray(stored) ? stored.filter((item): item is Recipe => Boolean(item && typeof item === "object" && typeof item.name === "string" && Array.isArray(item.ingredients) && Array.isArray(item.steps))) : []);
    } catch { setFavorites([]); }
  }, []);

  useEffect(() => {
    if (authPending || !userId) return;
    const controller = new AbortController();
    async function restoreSavedRecipes() {
      try {
        let local: Recipe[] = [];
        try {
          const stored: unknown = JSON.parse(localStorage.getItem("mealmart-favorite-recipes-v1") || "[]");
          if (Array.isArray(stored)) local = stored.filter((item): item is Recipe => Boolean(item && typeof item === "object" && typeof item.name === "string" && Array.isArray(item.ingredients) && Array.isArray(item.steps)));
        } catch { /* Recover saved records from the account database below. */ }
        const response = await fetch("/api/account/recipes", { method: local.length ? "POST" : "GET", headers: local.length ? { "Content-Type": "application/json" } : undefined, body: local.length ? JSON.stringify({ recipes: local }) : undefined, signal: controller.signal });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not restore saved recipes.");
        const saved: Recipe[] = local.length ? data.recipes : data as Recipe[];
        setFavorites(saved);
        try { localStorage.setItem("mealmart-favorite-recipes-v1", JSON.stringify(saved)); } catch { /* DB remains authoritative when storage is unavailable. */ }
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Could not restore saved recipes.");
      }
    }
    void restoreSavedRecipes();
    return () => controller.abort();
  }, [authPending, userId]);

  const matches = useMemo(() => {
    const sourceRecipe = selected ?? recipes[0];
    if (!sourceRecipe) return [];
    const terms = sourceRecipe.ingredients.map(item => item.name.toLocaleLowerCase());
    const all: Match[] = [];
    for (const restaurant of restaurants) {
      for (const item of (menuByRestaurant[restaurant.id] ?? [])) {
        const haystack = `${item.name} ${item.description}`.toLocaleLowerCase();
        const match = terms.find(term => term.length >= 3 && (haystack.includes(term) || term.split(/\s+/).some(word => word.length >= 5 && haystack.includes(word))));
        if (match) all.push({ ingredient: match, item, restaurantId: restaurant.id, restaurantName: restaurant.name });
      }
    }
    return all.slice(0, 5);
  }, [recipes, selected]);

  function addIngredient(value: string) {
    const clean = value.trim().replace(/\s+/g, " ").slice(0, 50);
    if (clean && !ingredients.some(item => item.toLocaleLowerCase() === clean.toLocaleLowerCase())) setIngredients(current => [...current, clean].slice(0, 15));
    setDraft("");
  }

  async function generate() {
    if (!ingredients.length) { setError("Add at least one ingredient to get started."); return; }
    setLoading(true); setError(""); setMessage(""); setSelected(null); setAdded([]);
    const input: RecipeRequest = { ingredients, cuisine, maxTime, servings, dietary };
    try {
      const response = await fetch("/api/recipes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
      const data = await response.json() as { recipes?: Recipe[]; source?: "demo" | "ai"; message?: string; error?: string };
      if (!response.ok || !Array.isArray(data.recipes) || !data.recipes.length) throw new Error(data.error || "Recipes could not be generated. Please try again.");
      setRecipes(data.recipes); setSource(data.source ?? "demo"); setMessage(data.message ?? "");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }

  function toggleFavorite(recipe: Recipe) {
    const key = recipe.name.toLowerCase();
    const isSaved = favorites.some(item => item.name.toLowerCase() === key);
    const next = isSaved ? favorites.filter(item => item.name.toLowerCase() !== key) : [...favorites, recipe];
    setFavorites(next);
    try { localStorage.setItem("mealmart-favorite-recipes-v1", JSON.stringify(next)); } catch { /* Favorites remain available in memory. */ }
    if (userId) {
      const request = isSaved ? fetch(`/api/account/recipes?name=${encodeURIComponent(recipe.name)}`, { method: "DELETE" }) : fetch("/api/account/recipes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recipe }) });
      void request.then(async response => { if (!response.ok) { const data = await response.json(); throw new Error(data.error || "Could not update saved recipes."); } }).catch(cause => setError(cause instanceof Error ? cause.message : "Could not update saved recipes."));
    }
  }

  function addMatch(match: Match) {
    addItem({ restaurantId: match.restaurantId, restaurantName: match.restaurantName, itemId: match.item.id, name: match.item.name, unitPrice: match.item.price, choices: [] });
    setAdded(current => [...current, `${match.restaurantId}:${match.item.id}`]);
  }

  return <main className="min-h-screen bg-[#fbf8f1] text-[#25281f]">
    <header className="mx-auto flex max-w-[1168px] items-center justify-between px-5 py-5 md:px-9"><Link href="/" className="flex items-center gap-2" aria-label="MealMart home"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#ed6a43] text-xl text-white">m</span><span className="text-[21px] font-black tracking-[-1.3px]">meal<span className="text-[#ed6a43]">mart</span><span className="ml-1 align-top text-[10px] text-[#65765c]">✳</span></span></Link><nav className="flex items-center gap-3"><Link href="/#popular" className="hidden text-sm font-semibold text-[#64775b] hover:text-[#ed6a43] sm:inline">Explore</Link><CartButton/><AccountNavigation/></nav></header>
    <div className="mx-auto max-w-[1000px] px-5 pb-16 md:px-9"><Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#64775b]"><ArrowLeft size={14}/> Back to MealMart</Link>
      <div className="relative mt-5 overflow-hidden rounded-[28px] bg-[#e8ecdf] px-6 py-8 sm:px-10 md:py-10"><div className="absolute -right-8 -top-20 h-56 w-56 rounded-full border-[32px] border-white/30"/><div className="relative max-w-2xl"><p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/75 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[1.4px] text-[#64775b]"><Sparkles size={13}/> Your kitchen sidekick</p><h1 className="serif text-4xl tracking-[-1.5px] sm:text-5xl">Make something <i className="font-normal text-[#64775b]">wonderful.</i></h1><p className="mt-3 max-w-xl text-sm leading-6 text-[#72796b]">Share what you have, set the mood, and get a practical recipe made for your kitchen.</p></div></div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[.9fr_1.1fr]">
        <section className="rounded-[24px] border border-[#eee8dd] bg-white p-5 sm:p-6" aria-labelledby="ingredients-heading"><div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[1.3px] text-[#ed6a43]">Start with what you have</p><h2 id="ingredients-heading" className="serif mt-1 text-2xl">Your ingredients</h2></div><ChefHat className="text-[#64775b]" size={23}/></div>
          <form className="mt-4 flex gap-2" onSubmit={event => { event.preventDefault(); addIngredient(draft); }}><label className="sr-only" htmlFor="ingredient-input">Add an ingredient</label><input id="ingredient-input" value={draft} onChange={event => setDraft(event.target.value)} placeholder="e.g. tomatoes, chickpeas…" className="min-w-0 flex-1 rounded-xl border border-[#e8e1d4] bg-[#fdfcf9] px-3.5 py-3 text-sm outline-none focus:border-[#64775b]"/><button className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#64775b] text-white" aria-label="Add ingredient"><Plus size={18}/></button></form>
          <div className="mt-3 flex min-h-10 flex-wrap gap-2" aria-live="polite">{ingredients.map(item => <span key={item} className="inline-flex items-center gap-1.5 rounded-full bg-[#edf1e8] px-3 py-1.5 text-xs font-semibold text-[#52664a]">{item}<button type="button" aria-label={`Remove ${item}`} onClick={() => setIngredients(current => current.filter(value => value !== item))}><X size={13}/></button></span>)}{ingredients.length === 0 && <span className="py-1 text-xs text-[#858378]">No ingredients added yet</span>}</div>
          <p className="mt-4 text-[10px] font-bold uppercase tracking-[1px] text-[#858378]">Quick add</p><div className="mt-2 flex flex-wrap gap-2">{suggestions.map(item => <button type="button" key={item} onClick={() => addIngredient(item)} disabled={ingredients.some(value => value.toLowerCase() === item.toLowerCase()) || ingredients.length >= 15} className="rounded-full border border-[#eee8dd] px-3 py-1.5 text-[11px] font-medium text-[#66675e] hover:border-[#64775b] disabled:opacity-40">+ {item}</button>)}</div>
          <div className="my-5 h-px bg-[#f0ece5]"/><p className="mb-3 text-[10px] font-bold uppercase tracking-[1px] text-[#ed6a43]">Make it yours</p>
          <label className="mb-3 block text-xs font-semibold">Cuisine<select value={cuisine} onChange={event => setCuisine(event.target.value)} className="mt-1.5 block w-full rounded-xl border border-[#e8e1d4] bg-white px-3 py-2.5 text-sm">{recipeCuisines.map(item => <option key={item}>{item}</option>)}</select></label>
          <div className="grid grid-cols-2 gap-3"><label className="text-xs font-semibold">Max time <select value={maxTime} onChange={event => setMaxTime(Number(event.target.value))} className="mt-1.5 block w-full rounded-xl border border-[#e8e1d4] bg-white px-3 py-2.5 text-sm">{[20,30,40,60,90].map(item => <option key={item} value={item}>{item} min</option>)}</select></label><label className="text-xs font-semibold">Servings <select value={servings} onChange={event => setServings(Number(event.target.value))} className="mt-1.5 block w-full rounded-xl border border-[#e8e1d4] bg-white px-3 py-2.5 text-sm">{[1,2,3,4,5,6,8,10,12].map(item => <option key={item} value={item}>{item} people</option>)}</select></label></div>
          <label className="mt-3 block text-xs font-semibold">Dietary preference<select value={dietary} onChange={event => setDietary(event.target.value)} className="mt-1.5 block w-full rounded-xl border border-[#e8e1d4] bg-white px-3 py-2.5 text-sm">{dietaryOptions.map(item => <option key={item}>{item}</option>)}</select></label>
          <button type="button" onClick={generate} disabled={loading} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#ed6a43] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#d95c37] disabled:cursor-wait disabled:opacity-60"><Sparkles size={16}/>{loading ? "Cooking up ideas…" : recipes.length ? "Generate another batch" : "Find my recipe"}</button>
        </section>
        <section aria-labelledby="results-heading"><div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[1.3px] text-[#64775b]">Fresh from your kitchen</p><h2 id="results-heading" className="serif mt-1 text-2xl">Recipe ideas</h2></div>{recipes.length > 0 && <button type="button" onClick={generate} disabled={loading} className="text-xs font-bold text-[#64775b] hover:text-[#ed6a43]">Regenerate ↻</button>}</div>
          {error && <div role="alert" className="mb-4 rounded-2xl border border-[#f0d4c9] bg-[#fff8f5] p-4 text-sm text-[#a34f3c]">{error}</div>}
          {loading && <div role="status" className="space-y-3"><p className="text-sm text-[#77786e]">Finding a delicious way to use your ingredients…</p>{[0,1].map(item => <div key={item} className="h-52 animate-pulse rounded-[22px] bg-[#eee8dd]"/>)}<span className="sr-only">Generating recipes</span></div>}
          {!loading && recipes.length === 0 && !error && <div className="rounded-[24px] border border-dashed border-[#ddd4c5] bg-white px-5 py-14 text-center"><span className="text-4xl">🍲</span><h3 className="serif mt-3 text-2xl">A good idea is simmering</h3><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#858378]">Add a few ingredients and choose your preferences. We’ll suggest recipes you can make at home.</p></div>}
          {!loading && recipes.length > 0 && <>{source === "demo" && <p className="mb-3 rounded-xl bg-[#fff5e9] px-4 py-3 text-xs leading-5 text-[#795d3e]">{message || "Demo mode recipes are active. Configure an AI key for personalized generation."}</p>}{source === "ai" && <p className="mb-3 text-xs text-[#64775b]">AI-generated ideas · check ingredients and cooking temperatures for your needs.</p>}
            {recipes.filter(recipe => !query || `${recipe.name} ${recipe.description} ${recipe.ingredients.map(item => item.name).join(" ")}`.toLowerCase().includes(query.toLowerCase())).map((recipe, index) => { const isFavorite = favorites.some(item => item.name.toLowerCase() === recipe.name.toLowerCase()); return <article key={recipe.id} className="mb-4 overflow-hidden rounded-[22px] border border-[#eee8dd] bg-white shadow-[0_5px_18px_rgba(61,54,37,.04)]"><button type="button" onClick={() => setSelected(recipe)} className="food-image block h-40 w-full text-left sm:h-48" style={{ backgroundImage: `url(${imageFor(recipe, index)})` }} aria-label={`View ${recipe.name} recipe`}/><div className="p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div><span className="rounded-full bg-[#edf1e8] px-2.5 py-1 text-[10px] font-bold text-[#64775b]">{recipe.cuisine}</span><h3 className="serif mt-2 text-xl">{recipe.name}</h3></div><button type="button" onClick={() => toggleFavorite(recipe)} aria-label={isFavorite ? "Remove saved recipe" : "Save recipe"} className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${isFavorite ? "bg-[#fff0e9] text-[#ed6a43]" : "bg-[#f6f2e9] text-[#737568]"}`}><Heart size={17} fill={isFavorite ? "currentColor" : "none"}/></button></div><p className="mt-2 line-clamp-2 text-xs leading-5 text-[#77786e]">{recipe.description}</p><div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-[#6f7067]"><span className="inline-flex items-center gap-1"><Clock3 size={13}/>{recipe.prepMinutes + recipe.cookMinutes} min</span><span>{recipe.servings} servings</span><span>{recipe.ingredients.length} ingredients</span></div><button type="button" onClick={() => setSelected(recipe)} className="mt-4 w-full rounded-full border border-[#dce3d5] py-2.5 text-xs font-bold text-[#64775b] hover:bg-[#f6f8f3]">View recipe & shop matches</button></div></article>})}
            <label className="mt-5 flex items-center gap-2 rounded-xl border border-[#e8e1d4] bg-white px-3 py-2.5"><Search size={15} className="text-[#858378]"/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search your generated recipes" className="min-w-0 flex-1 text-xs outline-none" aria-label="Search generated recipes"/></label>
          </>}
          {!loading && favorites.length > 0 && <div className="mt-6 rounded-[22px] border border-[#eee8dd] bg-white p-4"><h3 className="serif flex items-center gap-2 text-xl"><Heart size={17} className="text-[#ed6a43]"/>Saved recipes</h3><div className="mt-3 space-y-2">{favorites.map(recipe => <div key={recipe.name} className="flex items-center justify-between gap-3 rounded-xl bg-[#fbf8f1] p-3"><div className="min-w-0"><p className="truncate text-xs font-bold">{recipe.name}</p><p className="mt-1 text-[10px] text-[#858378]">{recipe.cuisine} · {recipe.prepMinutes + recipe.cookMinutes} min · {recipe.servings} servings</p></div><button type="button" onClick={() => setSelected(recipe)} className="shrink-0 text-xs font-bold text-[#64775b] hover:text-[#ed6a43]">Open recipe</button></div>)}</div></div>}
        </section>
      </div>
    </div>
    {selected && <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#25281f]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }}><section role="dialog" aria-modal="true" aria-labelledby="recipe-detail-heading" className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[26px] bg-[#fbf8f1] shadow-2xl sm:rounded-[26px]"><div className="food-image relative h-48 sm:h-56" style={{ backgroundImage: `url(${imageFor(selected, recipes.indexOf(selected))})` }}><button type="button" onClick={() => setSelected(null)} aria-label="Close recipe details" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white text-[#25281f]"><X size={18}/></button><button type="button" onClick={() => toggleFavorite(selected)} className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold"><Bookmark size={14} fill={favorites.some(item => item.name.toLowerCase() === selected.name.toLowerCase()) ? "currentColor" : "none"}/>{favorites.some(item => item.name.toLowerCase() === selected.name.toLowerCase()) ? "Saved" : "Save recipe"}</button></div><div className="p-5 sm:p-7"><p className="text-[10px] font-bold uppercase tracking-[1.3px] text-[#64775b]">{selected.cuisine} · {selected.prepMinutes + selected.cookMinutes} minutes · {selected.servings} servings</p><h2 id="recipe-detail-heading" className="serif mt-1 text-3xl">{selected.name}</h2><p className="mt-2 text-sm leading-6 text-[#72796b]">{selected.description}</p>
        <div className="mt-6 grid gap-6 sm:grid-cols-2"><div><h3 className="serif text-xl">Ingredients</h3><ul className="mt-3 space-y-2">{selected.ingredients.map(item => <li key={item.name} className="flex justify-between gap-3 border-b border-[#ebe5da] pb-2 text-xs"><span>{item.name}</span><span className="shrink-0 font-semibold text-[#64775b]">{item.quantity}</span></li>)}</ul></div><div><h3 className="serif text-xl">Let’s cook</h3><ol className="mt-3 space-y-3">{selected.steps.map((step, index) => <li key={step} className="flex gap-2.5 text-xs leading-5"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#64775b] text-[10px] font-bold text-white">{index + 1}</span>{step}</li>)}</ol></div></div>
        {selected.substitutions.length > 0 && <div className="mt-6 rounded-2xl bg-[#edf1e8] p-4"><h3 className="text-xs font-bold text-[#52664a]">Easy swaps</h3><ul className="mt-2 space-y-2">{selected.substitutions.map(item => <li key={item.missing} className="text-xs leading-5 text-[#596452]"><b>{item.missing}:</b> {item.replacement}</li>)}</ul></div>}
        <div className="mt-6 rounded-2xl border border-[#eee8dd] bg-white p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="serif text-xl">Find a MealMart match</h3><p className="mt-1 text-xs leading-5 text-[#858378]">Only existing restaurant menu items are shown. Adding one is always your choice.</p></div><Check size={18} className="text-[#64775b]"/></div>{matches.length ? <div className="mt-3 space-y-2">{matches.map(match => { const key = `${match.restaurantId}:${match.item.id}`; return <div key={key} className="flex items-center justify-between gap-3 rounded-xl bg-[#fbf8f1] p-3"><div className="min-w-0"><p className="truncate text-xs font-bold">{match.item.name}</p><p className="mt-1 truncate text-[10px] text-[#858378]">Matches “{match.ingredient}” · {match.restaurantName} · ₹{match.item.price}</p></div><button type="button" onClick={() => addMatch(match)} className="flex shrink-0 items-center gap-1 rounded-full bg-[#64775b] px-3 py-2 text-[10px] font-bold text-white">{added.includes(key) ? <><Check size={12}/> Added</> : <><Plus size={12}/> Add</>}</button></div>})}</div> : <p className="mt-3 rounded-xl bg-[#fbf8f1] p-3 text-xs text-[#77786e]">No matching catalog items for these ingredients right now. We only show confirmed menu matches.</p>}</div>
        <p className="mt-4 text-[10px] leading-4 text-[#858378]">Recipe suggestions are for inspiration. Check ingredient labels and cook foods to safe temperatures.</p></div></section></div>}
  </main>;
}
