import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowLeft, ClipboardList, MapPin, PackageCheck } from "lucide-react";
import { CartButton } from "@/components/cart/cart-button";
import { AccountNavigation } from "@/components/auth/account-navigation";
import { ReorderButton } from "@/components/orders/reorder-button";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSimulatedOrderStatus, ORDER_STATUS_LABELS } from "@/lib/order-tracking";

export const metadata: Metadata = { title: "Order history | MealMart" };
export const dynamic = "force-dynamic";

type AddressSummary = { fullName: string; street: string; city: string; state: string; postalCode: string };
function parseAddress(value: string): AddressSummary {
  try { return JSON.parse(value) as AddressSummary; }
  catch { return { fullName: "", street: "", city: "", state: "", postalCode: "" }; }
}

export default async function OrderHistoryPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/signin?callbackURL=/account/orders");
  const orders = await prisma.order.findMany({ where: { userId: session.user.id }, include: { items: true }, orderBy: { placedAt: "desc" } });
  return <main className="min-h-screen bg-[#fbf8f1]">
    <header className="mx-auto flex max-w-[950px] items-center justify-between px-5 py-5 md:px-9"><Link href="/" className="font-black tracking-[-1px]">meal<span className="text-[#ed6a43]">mart</span></Link><div className="flex items-center gap-3"><CartButton/><AccountNavigation/></div></header>
    <div className="mx-auto max-w-[950px] px-5 pb-16 md:px-9"><Link href="/account" className="inline-flex items-center gap-2 text-xs font-semibold text-[#64775b]"><ArrowLeft size={14}/> Account</Link><p className="mt-5 text-[10px] font-bold uppercase tracking-[1.5px] text-[#ed6a43]">Your MealMart</p><h1 className="serif mt-1 text-4xl">Order history</h1>
      {orders.length === 0 ? <section className="mt-6 rounded-[24px] border border-dashed border-[#ddd4c5] bg-white px-5 py-12 text-center"><ClipboardList className="mx-auto text-[#64775b]"/><h2 className="serif mt-3 text-2xl">No orders yet</h2><p className="mt-2 text-sm text-[#858378]">Your completed orders will be saved here.</p><Link href="/#popular" className="mt-4 inline-block rounded-full bg-[#ed6a43] px-5 py-3 text-xs font-bold text-white">Explore restaurants</Link></section> : <div className="mt-6 space-y-4">{orders.map(order => {
        const address = parseAddress(order.address);
        const status = getSimulatedOrderStatus(order.placedAt);
        return <article key={order.id} className="rounded-[22px] border border-[#eee8dd] bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[1px] text-[#64775b]">{ORDER_STATUS_LABELS[status]} · {new Date(order.placedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</p><h2 className="mt-1 break-all font-bold">Order {order.id}</h2><p className="mt-1 inline-flex items-center gap-1 text-xs text-[#858378]"><MapPin size={12}/>{address.street}, {address.city}</p></div><span className="rounded-full bg-[#edf1e8] px-3 py-2 text-xs font-bold text-[#52664a]">₹{order.total}</span></div>
          <div className="mt-4 space-y-2 border-t border-[#f0ece5] pt-3">{order.items.map(item => <div key={item.id} className="flex justify-between gap-3 text-xs"><span>{item.quantity} × {item.itemName}<span className="block text-[10px] text-[#858378]">{item.restaurantName}{item.choices !== "[]" && ` · ${item.choices}`}</span></span><b>₹{item.unitPrice * item.quantity}</b></div>)}</div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0ece5] pt-4"><p className="text-[10px] text-[#858378]">Mock payment · no real payment was collected</p><div className="flex flex-wrap items-center gap-2"><Link href={`/orders/${encodeURIComponent(order.id)}`} className="inline-flex items-center gap-1 rounded-full border border-[#dce3d5] px-4 py-2.5 text-xs font-bold text-[#64775b]"><PackageCheck size={13}/> Track order</Link><ReorderButton orderId={order.id}/></div></div>
        </article>;
      })}</div>}
    </div>
  </main>;
}
