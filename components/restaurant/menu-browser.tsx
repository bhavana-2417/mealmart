"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Plus, Search, X } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { calculateMenuItemPrice, filterMenuItems, menuCategoryOrder, type MenuItem } from "@/lib/menu";

type MenuBrowserProps = { restaurantId: string; restaurantName: string; menu: MenuItem[] };

export function MenuBrowser({ restaurantId, restaurantName, menu }: MenuBrowserProps) {
  const { addItem } = useCart();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [addedMessage, setAddedMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 180);
    return () => window.clearTimeout(timer);
  }, []);

  const categories = useMemo(() => menuCategoryOrder.filter(category => menu.some(item => item.category === category)), [menu]);
  const visibleMenu = useMemo(() => filterMenuItems(menu, query, activeCategory), [menu, query, activeCategory]);
  const visibleCategories = categories.filter(category => visibleMenu.some(item => item.category === category));

  const addMenuItem = (item: MenuItem) => {
    if (item.sizes?.length || item.addOns?.length) {
      setSelectedItem(item);
      setSelectedSize(item.sizes?.[0]?.name ?? "");
      setSelectedAddOns([]);
      return;
    }
    addItem({ restaurantId, restaurantName, itemId: item.id, name: item.name, unitPrice: item.price, choices: [] });
    announceAdded(item.name);
  };

  const announceAdded = (name: string) => {
    setAddedMessage(`${name} added to your basket`);
    window.setTimeout(() => setAddedMessage(""), 2400);
  };

  const customizationPrice = selectedItem ? calculateMenuItemPrice(selectedItem, selectedSize, selectedAddOns) : 0;

  const confirmCustomization = () => {
    if (!selectedItem) return;
    const choices = [...(selectedSize ? [selectedSize] : []), ...selectedAddOns];
    addItem({ restaurantId, restaurantName, itemId: selectedItem.id, name: selectedItem.name, unitPrice: customizationPrice, choices });
    announceAdded(selectedItem.name);
    setSelectedItem(null);
  };

  const toggleAddOn = (name: string) => setSelectedAddOns(current => current.includes(name) ? current.filter(item => item !== name) : [...current, name]);

  return <section aria-labelledby="menu-heading" className="mx-auto max-w-[1120px] px-5 pb-16 md:px-9">
    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[1.6px] text-[#ed6a43]">Made fresh, just for you</p><h2 id="menu-heading" className="serif mt-1 text-3xl tracking-[-.8px]">Explore the menu</h2></div><label className="flex items-center gap-2 rounded-xl border border-[#e8e1d4] bg-white px-3.5 py-3 sm:w-[290px]"><Search size={16} className="shrink-0 text-[#96958a]"/><input value={query} onChange={event => { setQuery(event.target.value); setActiveCategory(""); }} placeholder="Search this menu" aria-label="Search this restaurant menu" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#aaa99f]"/>{query && <button type="button" aria-label="Clear menu search" onClick={() => setQuery("")} className="text-[#858378]"><X size={15}/></button>}</label></div>

    <nav aria-label="Menu categories" className="hide-scrollbar sticky top-0 z-20 -mx-5 mb-6 flex gap-2 overflow-x-auto border-y border-[#eee8dd] bg-[#fbf8f1]/95 px-5 py-3 backdrop-blur md:-mx-9 md:px-9">{categories.map(category => <button key={category} type="button" onClick={() => { setActiveCategory(current => current === category ? "" : category); setQuery(""); document.getElementById(`menu-${category.replaceAll(" ", "-")}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition ${activeCategory === category ? "bg-[#64775b] text-white" : "border border-[#e8e1d4] bg-white text-[#52554a] hover:border-[#64775b]"}`}>{category}</button>)}</nav>

    {loading ? <div role="status" className="grid gap-3">{[0,1,2].map(index => <div key={index} className="h-36 animate-pulse rounded-2xl bg-[#eee8dd]"/>)}<span className="sr-only">Loading menu</span></div> : menu.length === 0 ? <div role="alert" className="rounded-2xl border border-dashed border-[#ddd4c5] px-5 py-12 text-center"><h3 className="font-bold">This menu is being refreshed</h3><p className="mt-2 text-sm text-[#77786e]">Please check back soon or browse another neighborhood spot.</p></div> : visibleMenu.length === 0 ? <div className="rounded-2xl border border-dashed border-[#ddd4c5] px-5 py-12 text-center"><h3 className="font-bold">No dishes match that search</h3><p className="mt-2 text-sm text-[#77786e]">Try a different dish or browse a menu category.</p><button type="button" onClick={() => { setQuery(""); setActiveCategory(""); }} className="mt-4 rounded-full bg-[#64775b] px-4 py-2.5 text-xs font-bold text-white">Show full menu</button></div> : activeCategory ? <div id={`menu-${activeCategory.replaceAll(" ", "-")}`} className="scroll-mt-20"><MenuCategory category={activeCategory} items={visibleMenu} onAdd={addMenuItem}/></div> : visibleCategories.map(category => <div key={category} id={`menu-${category.replaceAll(" ", "-")}`} className="scroll-mt-20"><MenuCategory category={category} items={visibleMenu.filter(item => item.category === category)} onAdd={addMenuItem}/></div>)}

    {addedMessage && <div role="status" className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-full bg-[#25281f] px-5 py-3 text-center text-xs font-semibold text-white shadow-xl"><Check size={14} className="mr-2 inline text-[#b7d1a1]"/>{addedMessage}</div>}

    {selectedItem && <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#25281f]/45 p-0 sm:items-center sm:p-5" onMouseDown={event => { if (event.target === event.currentTarget) setSelectedItem(null); }}><section role="dialog" aria-modal="true" aria-labelledby="customize-heading" className="max-h-[90vh] w-full max-w-[480px] overflow-y-auto rounded-t-[26px] bg-[#fbf8f1] p-5 sm:rounded-[26px] sm:p-7"><div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#ed6a43]">Make it yours</p><h2 id="customize-heading" className="serif mt-1 text-2xl">{selectedItem.name}</h2><p className="mt-1 text-xs text-[#858378]">Choose your size and any extras.</p></div><button type="button" aria-label="Close customization" onClick={() => setSelectedItem(null)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#e8e1d4] bg-white"><X size={16}/></button></div>
      {selectedItem.sizes && <fieldset className="mt-6"><legend className="mb-2 text-xs font-bold">Size</legend><div className="space-y-2">{selectedItem.sizes.map(size => <label key={size.name} className="flex cursor-pointer items-center justify-between rounded-xl border border-[#e8e1d4] bg-white px-3.5 py-3 text-sm"><span className="flex items-center gap-2"><input type="radio" name="menu-size" checked={selectedSize === size.name} onChange={() => setSelectedSize(size.name)} className="accent-[#64775b]"/>{size.name}</span><span>₹{selectedItem.price + size.price}</span></label>)}</div></fieldset>}
      {selectedItem.addOns && <fieldset className="mt-5"><legend className="mb-2 text-xs font-bold">Add-ons</legend><div className="space-y-2">{selectedItem.addOns.map(addOn => <label key={addOn.name} className="flex cursor-pointer items-center justify-between rounded-xl border border-[#e8e1d4] bg-white px-3.5 py-3 text-sm"><span className="flex items-center gap-2"><input type="checkbox" checked={selectedAddOns.includes(addOn.name)} onChange={() => toggleAddOn(addOn.name)} className="accent-[#64775b]"/>{addOn.name}</span><span>+ ₹{addOn.price}</span></label>)}</div></fieldset>}
      <button type="button" onClick={confirmCustomization} className="mt-6 flex w-full items-center justify-between rounded-full bg-[#ed6a43] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#d95c37]"><span>Add to basket</span><span>₹{customizationPrice}</span></button>
    </section></div>}
  </section>;
}

function MenuCategory({ category, items, onAdd }: { category: string; items: MenuItem[]; onAdd: (item: MenuItem) => void }) {
  return <section aria-labelledby={`heading-${category}`} className="mb-9"><div className="mb-4 flex items-end justify-between"><h3 id={`heading-${category}`} className="serif text-2xl">{category}</h3><span className="text-[11px] text-[#858378]">{items.length} dishes</span></div><div className="space-y-3">{items.map(item => <article key={item.id} className="flex gap-3 rounded-2xl border border-[#eee8dd] bg-white p-3.5 sm:gap-5 sm:p-4"><div className="food-image relative h-[105px] w-[105px] shrink-0 rounded-xl sm:h-[120px] sm:w-[138px]" style={{ backgroundImage: `url(https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=500&q=80)` }}><span title={item.vegetarian ? "Vegetarian" : "Non-vegetarian"} className={`absolute left-2 top-2 h-4 w-4 rounded-[3px] border-2 bg-white ${item.vegetarian ? "border-[#5b8c4a]" : "border-[#bd5b48]"}`}><span className={`absolute inset-[3px] rounded-full ${item.vegetarian ? "bg-[#5b8c4a]" : "bg-[#bd5b48]"}`}/></span></div><div className="flex min-w-0 flex-1 flex-col"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><h4 className="font-bold leading-5">{item.name}</h4><p className="mt-1 text-sm font-semibold">₹{item.price}</p></div><button type="button" onClick={() => onAdd(item)} className="flex shrink-0 items-center gap-1 rounded-lg border border-[#e4e9de] bg-[#f6f8f3] px-3 py-2 text-xs font-bold text-[#58744e] transition hover:border-[#64775b] hover:bg-[#edf1e8]"><Plus size={13}/> Add</button></div><p className="mt-1 line-clamp-2 text-xs leading-5 text-[#858378]">{item.description}</p>{((item.sizes?.length ?? 0) > 0 || (item.addOns?.length ?? 0) > 0) && <span className="mt-auto pt-1 text-[10px] font-semibold text-[#64775b]">Customizable · size and extras</span>}</div></article>)}</div></section>;
}
