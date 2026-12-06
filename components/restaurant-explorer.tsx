"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { filterRestaurants, type Restaurant } from "@/lib/restaurants";
import { RestaurantCard } from "@/components/restaurant-card";

type RestaurantExplorerProps = {
  query: string;
  onQueryChange: (query: string) => void;
};

export function RestaurantExplorer({ query, onQueryChange }: RestaurantExplorerProps) {
  const [cuisine, setCuisine] = useState("");
  const [minimumRating, setMinimumRating] = useState("0");
  const [vegetarianOnly, setVegetarianOnly] = useState(false);
  const [priceRange, setPriceRange] = useState<"all" | "budget" | "mid" | "premium">("all");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [restaurantData, setRestaurantData] = useState<Restaurant[]>([]);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    const controller = new AbortController();
    fetch("/api/restaurants", { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error("Catalog request failed");
      return response.json() as Promise<Restaurant[]>;
    }).then(data => { setRestaurantData(data); setLoadError(false); }).catch(() => { if (!controller.signal.aborted) setLoadError(true); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  const cuisineOptions = useMemo(() => Array.from(new Set(restaurantData.flatMap(restaurant => restaurant.cuisines))).sort(), [restaurantData]);

  const results = useMemo(() => {
    return filterRestaurants(restaurantData, { query, cuisine, minimumRating: Number(minimumRating), vegetarianOnly, priceRange });
  }, [restaurantData, query, cuisine, minimumRating, vegetarianOnly, priceRange]);

  const activeFilterCount = Number(Boolean(cuisine)) + Number(minimumRating !== "0") + Number(vegetarianOnly) + Number(priceRange !== "all");
  const clearFilters = () => { setCuisine(""); setMinimumRating("0"); setVegetarianOnly(false); setPriceRange("all"); };
  const controls = <>
    <label className="flex flex-col gap-1.5 text-[11px] font-semibold text-[#77786e]">Cuisine
      <select value={cuisine} onChange={event => setCuisine(event.target.value)} className="min-w-0 rounded-xl border border-[#e8e1d4] bg-white px-3 py-2.5 text-xs text-[#25281f] outline-none focus:border-[#ed6a43]"><option value="">All cuisines</option>{cuisineOptions.map(option => <option key={option} value={option}>{option}</option>)}</select>
    </label>
    <label className="flex flex-col gap-1.5 text-[11px] font-semibold text-[#77786e]">Rating
      <select value={minimumRating} onChange={event => setMinimumRating(event.target.value)} className="min-w-0 rounded-xl border border-[#e8e1d4] bg-white px-3 py-2.5 text-xs text-[#25281f] outline-none focus:border-[#ed6a43]"><option value="0">Any rating</option><option value="4">4.0 and up</option><option value="4.5">4.5 and up</option><option value="4.8">4.8 and up</option></select>
    </label>
    <label className="flex flex-col gap-1.5 text-[11px] font-semibold text-[#77786e]">Price for two
      <select value={priceRange} onChange={event => setPriceRange(event.target.value as typeof priceRange)} className="min-w-0 rounded-xl border border-[#e8e1d4] bg-white px-3 py-2.5 text-xs text-[#25281f] outline-none focus:border-[#ed6a43]"><option value="all">Any price</option><option value="budget">Up to ₹500</option><option value="mid">₹501–₹800</option><option value="premium">Above ₹800</option></select>
    </label>
    <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-[#e8e1d4] bg-white px-3 py-[11px] text-xs font-semibold text-[#25281f]"><input type="checkbox" checked={vegetarianOnly} onChange={event => setVegetarianOnly(event.target.checked)} className="accent-[#64775b]"/> Veg options</label>
  </>;

  return <section id="popular" className="mx-auto max-w-[1240px] px-5 py-12 md:px-9 md:py-16" aria-labelledby="listing-title">
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[1.6px] text-[#ed6a43]">Good around the corner</p><h2 id="listing-title" className="serif mt-1 text-3xl tracking-[-.8px] sm:text-[38px]">Neighborhood favorites</h2><p className="mt-2 text-sm text-[#858378]">Find a local gem by name, dish, or craving.</p></div><div className="flex items-center gap-2"><span className="text-xs text-[#858378]">{loading ? "Updating…" : `${results.length} spots`}</span><button type="button" onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)} className="flex items-center gap-2 rounded-full border border-[#e8e1d4] bg-white px-4 py-2.5 text-xs font-bold lg:hidden"><SlidersHorizontal size={14}/> Filters{activeFilterCount > 0 && <span className="grid h-5 w-5 place-items-center rounded-full bg-[#ed6a43] text-[10px] text-white">{activeFilterCount}</span>}</button></div></div>

    <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#eee8dd] bg-[#f6f2e9] p-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 text-xs font-bold"><SlidersHorizontal size={15} className="text-[#64775b]"/> Refine your picks</div><button type="button" onClick={clearFilters} disabled={activeFilterCount === 0} className="flex items-center gap-1 self-start text-xs font-bold text-[#64775b] disabled:cursor-not-allowed disabled:opacity-40 sm:self-auto"><RotateCcw size={13}/> Clear all filters{activeFilterCount > 0 && ` (${activeFilterCount})`}</button></div>

    <div className={`${mobileFiltersOpen ? "grid" : "hidden"} mb-5 grid-cols-2 gap-3 rounded-2xl border border-[#eee8dd] bg-[#f6f2e9] p-4 lg:grid lg:grid-cols-4`}>{controls}<button type="button" onClick={() => setMobileFiltersOpen(false)} className="col-span-2 flex items-center justify-center gap-1 rounded-xl bg-[#25281f] py-2.5 text-xs font-bold text-white lg:hidden">Show results <X size={13}/></button></div>

    {loadError ? <div role="alert" className="rounded-2xl border border-[#f0d4c9] bg-[#fff8f5] px-5 py-10 text-center"><h3 className="font-bold">We couldn’t load these restaurants</h3><p className="mt-2 text-sm text-[#77786e]">Please try again in a moment.</p><button type="button" onClick={() => { setLoadError(false); setLoading(true); fetch("/api/restaurants").then(async response => { if (!response.ok) throw new Error(); return response.json() as Promise<Restaurant[]>; }).then(data => { setRestaurantData(data); setLoadError(false); }).catch(() => setLoadError(true)).finally(() => setLoading(false)); }} className="mt-4 rounded-full bg-[#ed6a43] px-4 py-2 text-xs font-bold text-white">Try again</button></div> : loading ? <div role="status" aria-live="polite" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{[0,1,2].map(i => <div key={i} className="h-[310px] animate-pulse rounded-[22px] bg-[#eee8dd]"/>)}<span className="sr-only">Updating restaurant results</span></div> : results.length === 0 ? <div className="rounded-2xl border border-dashed border-[#ddd4c5] px-5 py-12 text-center"><span className="text-3xl">🥣</span><h3 className="mt-3 font-bold">No spots found for this mix</h3><p className="mt-2 text-sm text-[#77786e]">Try another dish or loosen your filters a little.</p><button type="button" onClick={() => { onQueryChange(""); clearFilters(); }} className="mt-4 rounded-full bg-[#64775b] px-4 py-2.5 text-xs font-bold text-white">Reset search and filters</button></div> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{results.map(restaurant => <RestaurantCard key={restaurant.id} restaurant={restaurant}/>)}</div>}
  </section>;
}
