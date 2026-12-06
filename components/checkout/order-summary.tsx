import { calculateOrderTotals } from "@/lib/checkout";
import type { CartItem, OrderTotals } from "@/lib/cart";

type OrderSummaryProps = {
  items: CartItem[];
  couponCode?: string | null;
  totals?: OrderTotals;
  compact?: boolean;
};

export function OrderSummary({ items, couponCode = null, totals, compact = false }: OrderSummaryProps) {
  const amount = totals ?? calculateOrderTotals(items, couponCode);
  return <section className="rounded-[22px] border border-[#eee8dd] bg-white p-5 sm:p-6">
    <h2 className="serif text-2xl">Order summary</h2>
    <div className="my-4 space-y-3 border-b border-[#f0ece5] pb-4">{items.map(item => <div key={item.key} className="flex justify-between gap-3 text-xs"><div className="min-w-0"><p className="font-semibold">{item.quantity} × {item.name}</p><p className="mt-0.5 truncate text-[#858378]">{item.restaurantName}{item.choices.length > 0 && ` · ${item.choices.join(", ")}`}</p></div><span className="shrink-0 font-semibold">₹{item.unitPrice * item.quantity}</span></div>)}</div>
    <dl className="space-y-3 text-sm"><div className="flex justify-between"><dt className="text-[#77786e]">Subtotal</dt><dd>₹{amount.subtotal}</dd></div><div className="flex justify-between"><dt className="text-[#77786e]">Delivery fee</dt><dd>{amount.deliveryFee === 0 && amount.subtotal > 0 ? <span className="font-semibold text-[#64775b]">Free</span> : `₹${amount.deliveryFee}`}</dd></div><div className="flex justify-between"><dt className="text-[#77786e]">Taxes (5%)</dt><dd>₹{amount.taxes}</dd></div>{amount.discount > 0 && <div className="flex justify-between"><dt className="text-[#64775b]">Coupon savings{couponCode && ` (${couponCode})`}</dt><dd className="font-semibold text-[#64775b]">− ₹{amount.discount}</dd></div>}</dl>
    <div className="mt-4 flex justify-between border-t border-[#eee8dd] pt-4 text-base font-bold"><span>{compact ? "Total" : "Total to pay"}</span><span>₹{amount.total}</span></div>
  </section>;
}
