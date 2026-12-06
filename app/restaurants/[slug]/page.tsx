import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock3, MapPin, Star } from "lucide-react";
import { CartButton } from "@/components/cart/cart-button";
import { MenuBrowser } from "@/components/restaurant/menu-browser";
import { menuCategoryOrder } from "@/lib/menu";
import { toMenuItem, toRestaurant } from "@/lib/catalog-db";
import { prisma } from "@/lib/db";

type RestaurantPageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function generateMetadata({ params }: RestaurantPageProps): Promise<Metadata> {
  const { slug } = await params;
  const row = await prisma.restaurant.findUnique({ where: { id: slug } });
  const restaurant = row ? toRestaurant(row) : null;
  return { title: restaurant ? `${restaurant.name} menu | mealmart` : "Restaurant not found | mealmart" };
}

export default async function RestaurantPage({ params }: RestaurantPageProps) {
  const { slug } = await params;
  const row = await prisma.restaurant.findUnique({ where: { id: slug }, include: { menuItems: true } });
  if (!row) notFound();
  const restaurant = toRestaurant(row);
  const menu = row.menuItems.map(toMenuItem).sort((left, right) => menuCategoryOrder.indexOf(left.category) - menuCategoryOrder.indexOf(right.category));

  return <main className="min-h-screen">
    <header className="mx-auto flex max-w-[1240px] items-center justify-between px-5 py-5 md:px-9">
      <Link href="/" className="flex items-center gap-2" aria-label="mealmart home"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#ed6a43] text-xl text-white">m</span><span className="text-[21px] font-black tracking-[-1.3px]">meal<span className="text-[#ed6a43]">mart</span><span className="ml-1 align-top text-[10px] text-[#65765c]">✳</span></span></Link>
      <Link href="/#popular" className="hidden items-center gap-2 text-xs font-semibold text-[#64775b] hover:text-[#ed6a43] sm:flex"><ArrowLeft size={14}/> All restaurants</Link>
      <CartButton/>
    </header>

    <section className="mx-auto max-w-[1120px] px-5 pb-8 pt-2 md:px-9 md:pb-10">
      <Link href="/#popular" className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#64775b] sm:hidden"><ArrowLeft size={14}/> All restaurants</Link>
      <div className="food-image relative h-[220px] overflow-hidden rounded-[26px] bg-[#e8e1d4] sm:h-[300px]" style={{ backgroundImage: `url(https://images.unsplash.com/${restaurant.image}?auto=format&fit=crop&w=1400&q=85)` }}><span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-bold backdrop-blur">{restaurant.badge}</span></div>
      <div className="flex flex-col justify-between gap-5 border-b border-[#eee8dd] py-6 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[1.6px] text-[#ed6a43]">{restaurant.cuisines.join(" · ")}</p><h1 className="serif mt-1 text-4xl tracking-[-1px] sm:text-[48px]">{restaurant.name}</h1><div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#77786e]"><span className="inline-flex items-center gap-1.5 font-semibold text-[#25281f]"><Star size={14} className="fill-[#64775b] text-[#64775b]"/>{restaurant.rating.toFixed(1)} <span className="font-normal text-[#77786e]">rating</span></span><span className="inline-flex items-center gap-1.5"><Clock3 size={14}/>{restaurant.deliveryMinutes}–{restaurant.deliveryMinutes + 6} min delivery</span><span className="inline-flex items-center gap-1.5"><MapPin size={14}/>{restaurant.location}</span></div></div><div className="rounded-2xl bg-[#f6f2e9] px-4 py-3 sm:text-right"><span className="block text-[10px] font-bold uppercase tracking-[1px] text-[#858378]">Average for two</span><b className="mt-1 block text-lg">₹{restaurant.priceForTwo}</b></div></div>
    </section>

    <MenuBrowser restaurantId={restaurant.id} restaurantName={restaurant.name} menu={menu}/>
    <footer className="border-t border-[#eee8dd] bg-[#f6f2e9]"><div className="mx-auto flex max-w-[1120px] flex-col justify-between gap-3 px-5 py-6 text-xs text-[#858378] sm:flex-row sm:items-center md:px-9"><span>Good food from {restaurant.name}, delivered with joy.</span><Link href="/" className="font-semibold text-[#64775b] hover:text-[#ed6a43]">Back to mealmart</Link></div></footer>
  </main>;
}
