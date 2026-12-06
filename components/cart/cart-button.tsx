"use client";

import { useState } from "react";
import { ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import Link from "next/link";

export function CartButton() {
  const { items, itemCount, subtotal } = useCart();
  const [open, setOpen] = useState(false);

  return <div className="relative">
    <button type="button" onClick={() => setOpen(current => !current)} aria-label={`Open basket, ${itemCount} items`} aria-expanded={open} className="relative grid h-10 w-10 place-items-center rounded-full border border-[#e8e1d4] bg-white"><ShoppingBag size={18}/>{itemCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#ed6a43] px-1 text-[10px] font-bold text-white ring-2 ring-[#fbf8f1]">{itemCount}</span>}</button>
    {open && <div className="absolute right-0 top-12 z-50 w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-[#eee8dd] bg-white p-4 text-left shadow-xl"><div className="flex items-center justify-between"><div><h2 className="font-bold">Your basket</h2><p className="mt-0.5 text-xs text-[#858378]">{itemCount} {itemCount === 1 ? "item" : "items"}</p></div><button type="button" onClick={() => setOpen(false)} aria-label="Close basket" className="grid h-8 w-8 place-items-center rounded-full hover:bg-[#f6f2e9]"><X size={16}/></button></div>
      {items.length === 0 ? <><p className="py-7 text-center text-sm text-[#858378]">Your basket is waiting for something delicious.</p><Link href="/#popular" onClick={() => setOpen(false)} className="block rounded-full bg-[#64775b] px-4 py-3 text-center text-xs font-bold text-white">Explore restaurants</Link></> : <><div className="my-3 max-h-52 space-y-3 overflow-y-auto border-y border-[#f0ece5] py-3">{items.map(item => <div key={item.key} className="flex justify-between gap-3 text-xs"><div><b>{item.quantity} × {item.name}</b><p className="mt-0.5 text-[#858378]">{item.restaurantName}{item.choices.length > 0 && ` · ${item.choices.join(", ")}`}</p></div><span className="font-semibold">₹{item.unitPrice * item.quantity}</span></div>)}</div><div className="flex justify-between text-sm font-bold"><span>Subtotal</span><span>₹{subtotal}</span></div><p className="mt-2 text-[10px] leading-4 text-[#858378]">Delivery and taxes are calculated at checkout.</p><Link href="/cart" onClick={() => setOpen(false)} className="mt-3 block rounded-full bg-[#ed6a43] px-4 py-3 text-center text-xs font-bold text-white hover:bg-[#d95c37]">Review cart and checkout</Link></>}
    </div>}
  </div>;
}
