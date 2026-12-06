"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { CartButton } from "@/components/cart/cart-button";
import { useCart } from "@/components/cart/cart-provider";
import { OrderSummary } from "@/components/checkout/order-summary";
import { findCoupon, getCouponError } from "@/lib/checkout";

export function CartPage() {
  const { items, subtotal, couponCode, setCouponCode, setQuantity, removeItem, ready } = useCart();
  const [couponInput, setCouponInput] = useState(couponCode ?? "");
  const [couponMessage, setCouponMessage] = useState("");
  const [couponError, setCouponError] = useState(false);

  useEffect(() => {
    if (couponCode) setCouponInput(couponCode);
  }, [couponCode]);

  const applyCoupon = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = getCouponError(couponInput, subtotal);
    if (error) { setCouponMessage(error); setCouponError(true); return; }
    const coupon = findCoupon(couponInput);
    setCouponCode(coupon?.code ?? null);
    setCouponInput(coupon?.code ?? "");
    setCouponMessage(`${coupon?.code} applied — ${coupon?.label}.`);
    setCouponError(false);
  };

  return <main className="min-h-screen">
    <header className="mx-auto flex max-w-[1120px] items-center justify-between px-5 py-5 md:px-9"><Link href="/" className="flex items-center gap-2" aria-label="mealmart home"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#ed6a43] text-xl text-white">m</span><span className="text-[21px] font-black tracking-[-1.3px]">meal<span className="text-[#ed6a43]">mart</span></span></Link><CartButton/></header>
    <div className="mx-auto max-w-[1120px] px-5 pb-14 md:px-9"><Link href="/#popular" className="text-xs font-semibold text-[#64775b] hover:text-[#ed6a43]">← Continue browsing</Link><div className="mb-7 mt-4"><p className="text-[10px] font-bold uppercase tracking-[1.6px] text-[#ed6a43]">Almost yours</p><h1 className="serif mt-1 text-4xl tracking-[-1px]">Your cart</h1></div>
      {!ready ? <div role="status" className="h-56 animate-pulse rounded-2xl bg-[#eee8dd]"/> : items.length === 0 ? <section className="rounded-[24px] border border-dashed border-[#ddd4c5] bg-white px-5 py-14 text-center"><span className="text-4xl">🥣</span><h2 className="serif mt-3 text-2xl">Your cart is taking a little breather</h2><p className="mt-2 text-sm text-[#77786e]">Find a neighborhood favorite and add something delicious.</p><Link href="/#popular" className="mt-5 inline-flex rounded-full bg-[#ed6a43] px-5 py-3 text-xs font-bold text-white">Explore restaurants</Link></section> : <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_.7fr]">
        <div className="space-y-4">{items.map(item => <article key={item.key} className="rounded-[22px] border border-[#eee8dd] bg-white p-4 sm:p-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[1px] text-[#64775b]">{item.restaurantName}</p><h2 className="mt-1 font-bold">{item.name}</h2>{item.choices.length > 0 && <p className="mt-1 text-xs text-[#858378]">{item.choices.join(" · ")}</p>}<p className="mt-2 text-sm font-semibold">₹{item.unitPrice} <span className="font-normal text-[#858378]">each</span></p></div><div className="flex items-center justify-between gap-4 sm:justify-end"><div className="flex items-center gap-3 rounded-full border border-[#e8e1d4] px-2 py-1.5"><button type="button" aria-label={`Decrease ${item.name} quantity`} disabled={item.quantity <= 1} onClick={() => setQuantity(item.key, item.quantity - 1)} className="grid h-7 w-7 place-items-center rounded-full text-[#64775b] hover:bg-[#f6f2e9] disabled:opacity-30"><Minus size={14}/></button><span aria-live="polite" className="min-w-4 text-center text-sm font-bold">{item.quantity}</span><button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => setQuantity(item.key, item.quantity + 1)} className="grid h-7 w-7 place-items-center rounded-full text-[#64775b] hover:bg-[#f6f2e9]"><Plus size={14}/></button></div><b className="min-w-14 text-right">₹{item.unitPrice * item.quantity}</b><button type="button" aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.key)} className="grid h-9 w-9 place-items-center rounded-full text-[#a34f3c] hover:bg-[#fff2ed]"><Trash2 size={16}/></button></div></div></article>)}
          <section className="rounded-[22px] border border-[#eee8dd] bg-white p-5"><h2 className="font-bold">Have a coupon?</h2><p className="mt-1 text-xs text-[#858378]">Try MEAL10, FIRST50 or FREESHIP.</p><form onSubmit={applyCoupon} className="mt-3 flex gap-2"><input value={couponInput} onChange={event => setCouponInput(event.target.value.toUpperCase())} aria-label="Coupon code" placeholder="Enter coupon code" className="min-w-0 flex-1 rounded-xl border border-[#e8e1d4] px-3 py-2.5 text-sm uppercase outline-none focus:border-[#ed6a43]"/><button className="rounded-xl bg-[#64775b] px-4 py-2.5 text-xs font-bold text-white">Apply</button></form>{couponMessage && <p role="status" className={`mt-3 text-xs ${couponError ? "text-[#b44d3e]" : "font-semibold text-[#64775b]"}`}>{couponMessage}</p>}{couponCode && <button type="button" onClick={() => { setCouponCode(null); setCouponInput(""); setCouponMessage("Coupon removed."); setCouponError(false); }} className="mt-2 text-xs font-semibold text-[#a34f3c] underline">Remove {couponCode}</button>}</section>
        </div>
        <aside className="space-y-4 lg:sticky lg:top-5"><OrderSummary items={items} couponCode={couponCode}/><Link href="/checkout" className="block rounded-full bg-[#ed6a43] px-5 py-4 text-center text-sm font-bold text-white shadow-sm transition hover:bg-[#d95c37]">Continue to checkout</Link><p className="text-center text-[10px] text-[#858378]">No real payment will be processed in this demo.</p></aside>
      </div>}</div>
  </main>;
}
