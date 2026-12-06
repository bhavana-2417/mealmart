"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Clock3, MapPin, PackageCheck, RefreshCw, UtensilsCrossed } from "lucide-react";
import type { OrderRecord } from "@/lib/cart";
import { ORDER_STATUS_LABELS, ORDER_STATUSES, type OrderStatus } from "@/lib/order-status";
import { OrderSummary } from "@/components/checkout/order-summary";
import { AccountNavigation } from "@/components/auth/account-navigation";

type TrackingData = { order: OrderRecord; tracking: { estimatedDeliveryAt: string | null } };
const icons = [Check, PackageCheck, UtensilsCrossed, MapPin, Check] as const;
const dateLabel = (value: string) => new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

export function OrderTracker({ initialOrder, isGuest }: { initialOrder: OrderRecord; isGuest: boolean }) {
  const [order, setOrder] = useState(initialOrder);
  const [estimatedDeliveryAt, setEstimatedDeliveryAt] = useState<string | null>(initialOrder.status === "delivered" ? null : new Date(new Date(initialOrder.placedAt).getTime() + 35 * 60_000).toISOString());
  const [refreshError, setRefreshError] = useState("");
  const [updatedAt, setUpdatedAt] = useState(Date.now());
  const activeStatus = (order.status && ORDER_STATUSES.includes(order.status as OrderStatus) ? order.status : "placed") as OrderStatus;
  const activeIndex = ORDER_STATUSES.indexOf(activeStatus);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    const refresh = async () => {
      try {
        const route = isGuest ? `/api/orders/${encodeURIComponent(initialOrder.id)}` : `/api/account/orders/${encodeURIComponent(initialOrder.id)}`;
        const response = await fetch(route, { cache: "no-store" });
        const data = await response.json() as TrackingData & { error?: string };
        if (!response.ok) throw new Error(data.error || "Tracking updates are temporarily unavailable.");
        if (!cancelled) { setOrder(data.order); setEstimatedDeliveryAt(data.tracking.estimatedDeliveryAt); setUpdatedAt(Date.now()); setRefreshError(""); }
      } catch (cause) {
        if (!cancelled) setRefreshError(cause instanceof Error ? cause.message : "Tracking updates are temporarily unavailable.");
      }
      if (!cancelled && activeStatus !== "delivered") timer = window.setTimeout(() => void refresh(), 5000);
    };
    timer = window.setTimeout(() => void refresh(), 3000);
    return () => { cancelled = true; if (timer !== undefined) window.clearTimeout(timer); };
  // Poll while this tracking page is open; the API persists each simulated transition.
  }, [initialOrder.id, isGuest, activeStatus]);

  const currentStep = ORDER_STATUS_LABELS[activeStatus];
  return <main className="min-h-screen bg-[#fbf8f1]">
    <header className="mx-auto flex max-w-[1000px] items-center justify-between px-5 py-5 md:px-9"><Link href="/" className="font-black tracking-[-1px]">meal<span className="text-[#ed6a43]">mart</span></Link><div className="flex items-center gap-3">{!isGuest && <AccountNavigation/>}</div></header>
    <div className="mx-auto max-w-[1000px] px-5 pb-16 md:px-9">
      <Link href={isGuest ? "/" : "/account/orders"} className="inline-flex items-center gap-2 text-xs font-semibold text-[#64775b]"><ArrowLeft size={14}/>{isGuest ? "Home" : "Order history"}</Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#ed6a43]">MealMart delivery</p><h1 className="serif mt-1 text-4xl">Track your order</h1></div><span className="rounded-full bg-[#edf1e8] px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-[#52664a]">Mock order</span></div>
      <section className="mt-6 rounded-[26px] border border-[#eee8dd] bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-wide text-[#858378]">Order ID</p><p className="mt-1 break-all font-bold">{order.id}</p><p className="mt-1 text-xs text-[#858378]">Placed {dateLabel(order.placedAt)}</p></div><div className="rounded-2xl bg-[#fbf8f1] px-4 py-3"><p className="text-[10px] font-bold uppercase tracking-wide text-[#858378]">Current status</p><p className="mt-1 font-bold text-[#52664a]">{currentStep}</p></div></div>
        <div className="mt-7 grid grid-cols-1 gap-0 sm:grid-cols-5">
          {ORDER_STATUSES.map((status, index) => {
            const Icon = icons[index];
            const complete = index <= activeIndex;
            const active = index === activeIndex;
            return <div key={status} className="relative flex gap-3 pb-5 last:pb-0 sm:flex-col sm:items-center sm:pb-0 sm:text-center">
              {index < ORDER_STATUSES.length - 1 && <span aria-hidden="true" className={`absolute left-[15px] top-8 h-[calc(100%-30px)] w-0.5 sm:left-[calc(50%+18px)] sm:top-[15px] sm:h-0.5 sm:w-[calc(100%-36px)] ${index < activeIndex ? "bg-[#64775b]" : "bg-[#e8e1d4]"}`}/>}
              <span className={`relative z-[1] grid h-8 w-8 shrink-0 place-items-center rounded-full ${complete ? "bg-[#64775b] text-white" : "bg-[#f1eee7] text-[#9a998f]"}`}><Icon size={15}/></span>
              <span className={`pt-1 text-xs ${active ? "font-bold text-[#25281f]" : complete ? "font-semibold text-[#64775b]" : "text-[#9a998f]"}`}>{ORDER_STATUS_LABELS[status]}</span>
            </div>;
          })}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#f0ece5] pt-4 text-xs">{estimatedDeliveryAt ? <p className="inline-flex items-center gap-2 text-[#64775b]"><Clock3 size={15}/>Estimated delivery by <b>{new Date(estimatedDeliveryAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}</b></p> : <p className="inline-flex items-center gap-2 font-semibold text-[#64775b]"><Check size={15}/>Delivered</p>}<span className="inline-flex items-center gap-1 text-[10px] text-[#858378]"><RefreshCw size={11}/> Updated {new Date(updatedAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit" })}</span></div>
        {refreshError ? <p role="status" className="mt-3 rounded-xl bg-[#fff2ed] p-3 text-xs text-[#a34f3c]">{refreshError} We’ll keep trying while this page is open.</p> : <p className="mt-3 text-[10px] text-[#858378]">Demo tracking advances automatically while this page is open. No delivery provider is connected.</p>}
      </section>
      <div className="mt-5 grid items-start gap-5 md:grid-cols-[1fr_.9fr]"><section className="rounded-[22px] border border-[#eee8dd] bg-white p-5"><div className="flex items-center gap-2"><MapPin size={16} className="text-[#ed6a43]"/><h2 className="font-bold">Delivery details</h2></div><p className="mt-3 font-semibold">{order.address.fullName}</p><p className="mt-1 text-sm leading-6 text-[#77786e]">{order.address.street}<br/>{order.address.city}, {order.address.state} {order.address.postalCode}<br/>{order.address.phone}</p>{order.address.instructions && <p className="mt-3 rounded-xl bg-[#f6f2e9] p-3 text-xs text-[#77786e]">Note: {order.address.instructions}</p>}<p className="mt-4 border-t border-[#f0ece5] pt-3 text-xs text-[#77786e]">Payment: <b className="text-[#25281f]">{order.paymentMethod === "mock-approved" ? "Mock payment approved" : "Pay on delivery (mock)"}</b></p></section><OrderSummary items={order.items} couponCode={order.couponCode} totals={order.totals} compact/></div>
      {!isGuest && <Link href="/account/orders" className="mt-5 inline-flex rounded-full border border-[#dce3d5] bg-white px-4 py-3 text-xs font-bold text-[#64775b]">Back to order history</Link>}
    </div>
  </main>;
}
