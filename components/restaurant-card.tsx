import { Clock3, IndianRupee, Star, Vegan } from "lucide-react";
import type { Restaurant } from "@/lib/restaurants";
import Link from "next/link";

type RestaurantCardProps = {
  restaurant: Restaurant;
};

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  return (
    <article className="group overflow-hidden rounded-[22px] border border-[#eee8dd] bg-white transition hover:-translate-y-1 hover:shadow-[0_15px_38px_rgba(61,54,37,.1)]">
      <Link href={`/restaurants/${restaurant.id}`} className="block text-left" aria-label={`View ${restaurant.name} menu`}>
        <div className="food-image relative h-[190px] sm:h-[205px]" style={{ backgroundImage: `url(https://images.unsplash.com/${restaurant.image}?auto=format&fit=crop&w=900&q=80)` }}>
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold backdrop-blur">{restaurant.badge}</span>
          {restaurant.vegetarianOptions && <span title="Vegetarian options available" className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-[#58744e]"><Vegan size={15}/></span>}
        </div>
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><Link href={`/restaurants/${restaurant.id}`} className="truncate font-bold tracking-[-.2px] hover:text-[#ed6a43]">{restaurant.name}</Link><p className="mt-1 truncate text-xs text-[#858378]">{restaurant.cuisines.join(" · ")}</p></div><span className="flex shrink-0 items-center gap-1 rounded-full bg-[#edf1e8] px-2 py-1 text-[11px] font-bold"><Star size={11} fill="currentColor" className="text-[#65775b]"/>{restaurant.rating.toFixed(1)}</span></div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#f0ece5] pt-3 text-xs"><span className="flex items-center gap-1.5 text-[#77786e]"><Clock3 size={13}/>{restaurant.deliveryMinutes}–{restaurant.deliveryMinutes + 6} min</span><span className="flex items-center gap-1 text-xs font-semibold"><IndianRupee size={12}/>{restaurant.priceForTwo} <span className="font-normal text-[#9a988d]">for two</span></span></div>
      </div>
    </article>
  );
}
