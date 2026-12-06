"use client";

import Link from "next/link";
import { ArrowRight, Check, MapPin } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { OrderSummary } from "@/components/checkout/order-summary";
import type { OrderRecord } from "@/lib/cart";

export function OrderConfirmation({ orderId, initialOrder }: { orderId: string; initialOrder?: OrderRecord | null }) {
  const { lastOrder, ready } = useCart();
  const order = initialOrder ?? (lastOrder?.id === orderId ? lastOrder : null);

  return <main className="min-h-screen px-5 py-8 md:py-14">
    <div className="mx-auto max-w-[760px]">{!ready ? <div role="status" className="h-72 animate-pulse rounded-[28px] bg-[#eee8dd]"/> : !order ? <section className="rounded-[28px] border border-[#eee8dd] bg-white px-5 py-14 text-center"><h1 className="serif text-3xl">Order details unavailable</h1><p className="mt-2 text-sm text-[#77786e]">This confirmation may have expired on this device.</p><Link href="/" className="mt-5 inline-flex rounded-full bg-[#64775b] px-5 py-3 text-xs font-bold text-white">Back to mealmart</Link></section> : <>
      <header className="mb-7 flex items-center justify-between"><Link href="/" className="flex items-center gap-2" aria-label="mealmart home"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#ed6a43] font-bold text-white">m</span><span className="font-black tracking-[-1px]">meal<span className="text-[#ed6a43]">mart</span></span></Link><span className="rounded-full bg-[#edf1e8] px-3 py-2 text-[10px] font-bold uppercase tracking-[1px] text-[#64775b]">Test order</span></header>
      <section className="mb-5 rounded-[28px] bg-[#e8ecdf] px-6 py-8 text-center sm:px-10 sm:py-10"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-[#64775b]"><Check size={28}/></span><p className="mt-4 text-[10px] font-bold uppercase tracking-[1.6px] text-[#64775b]">Order confirmed</p><h1 className="serif mt-1 text-3xl tracking-[-.7px] sm:text-4xl">A little joy is on its way.</h1><p className="mt-2 text-sm text-[#72796b]">Your mock order has been placed successfully.</p><p className="mt-4 inline-flex rounded-full bg-white/75 px-4 py-2 text-xs font-bold">Order {order.id}</p><p className="mt-2 text-[11px] text-[#72796b]">{new Date(order.placedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p></section>
      <div className="grid gap-5 sm:grid-cols-[1fr_.9fr]"><section className="rounded-[22px] border border-[#eee8dd] bg-white p-5"><div className="flex items-center gap-2"><MapPin size={16} className="text-[#ed6a43]"/><h2 className="font-bold">Delivering to</h2></div><p className="mt-3 font-semibold">{order.address.fullName}</p><p className="mt-1 text-sm leading-6 text-[#77786e]">{order.address.street}<br/>{order.address.city}, {order.address.state} {order.address.postalCode}<br/>{order.address.phone}</p>{order.address.instructions && <p className="mt-3 rounded-xl bg-[#f6f2e9] p-3 text-xs text-[#77786e]">Note: {order.address.instructions}</p>}<p className="mt-4 border-t border-[#f0ece5] pt-3 text-xs"><span className="text-[#858378]">Payment: </span><b>{order.paymentMethod === "mock-approved" ? "Mock payment approved" : "Pay on delivery (mock)"}</b></p></section><OrderSummary items={order.items} couponCode={order.couponCode} totals={order.totals} compact/></div>
      <Link href={`/orders/${encodeURIComponent(order.id)}`} className="mt-6 flex items-center justify-center gap-2 rounded-full bg-[#64775b] px-5 py-4 text-sm font-bold text-white hover:bg-[#52664a]">Track your order <ArrowRight size={16}/></Link><Link href="/" className="mt-3 flex items-center justify-center gap-2 rounded-full border border-[#e8e1d4] bg-white px-5 py-3.5 text-sm font-bold text-[#25281f]">Back to the good stuff</Link><p className="mt-4 text-center text-[10px] text-[#858378]">This is a mock order for testing. No restaurant or payment provider was contacted.</p>
    </>}</div>
  </main>;
}
