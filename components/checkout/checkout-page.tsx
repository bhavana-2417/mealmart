"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { CartButton } from "@/components/cart/cart-button";
import { useCart } from "@/components/cart/cart-provider";
import { OrderSummary } from "@/components/checkout/order-summary";
import { getCouponError, validateDeliveryAddress, type AddressErrors } from "@/lib/checkout";
import type { DeliveryAddress, OrderRecord } from "@/lib/cart";

const blankAddress: DeliveryAddress = { fullName: "", phone: "", street: "", city: "", state: "", postalCode: "", instructions: "" };

export function CheckoutPage() {
  const router = useRouter();
  const { items, couponCode, subtotal, placeOrder, ready } = useCart();
  const [address, setAddress] = useState(blankAddress);
  const [errors, setErrors] = useState<AddressErrors>({});
  const [paymentMethod, setPaymentMethod] = useState<OrderRecord["paymentMethod"]>("mock-cod");
  const [placing, setPlacing] = useState(false);
  const [orderError, setOrderError] = useState("");
  const couponError = couponCode ? getCouponError(couponCode, subtotal) : "";

  const updateAddress = (field: keyof DeliveryAddress, value: string) => {
    setAddress(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
  };

  const submitOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOrderError("");
    const validationErrors = validateDeliveryAddress(address);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0 || items.length === 0) return;
    setPlacing(true);
    try {
      const order = await placeOrder(address, paymentMethod);
      if (!order) { setPlacing(false); return; }
      router.push(`/order-confirmation/${order.id}`);
    } catch (cause) {
      setOrderError(cause instanceof Error ? cause.message : "Could not place the order. Your cart is still saved.");
      setPlacing(false);
    }
  };

  const field = (key: keyof Pick<DeliveryAddress, "fullName" | "phone" | "street" | "city" | "state" | "postalCode">, label: string, options: { type?: string; autoComplete?: string; inputMode?: "text" | "numeric" | "tel"; maxLength?: number } = {}) => <label className="block text-xs font-semibold text-[#52554a]">{label}<input required type={options.type ?? "text"} autoComplete={options.autoComplete} inputMode={options.inputMode} maxLength={options.maxLength} value={address[key]} onChange={event => updateAddress(key, event.target.value)} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `${key}-error` : undefined} className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-3 text-sm font-normal outline-none transition focus:border-[#ed6a43] ${errors[key] ? "border-[#bd5b48]" : "border-[#e8e1d4]"}`}/>{errors[key] && <span id={`${key}-error`} className="mt-1 block font-normal text-[#a34f3c]">{errors[key]}</span>}</label>;

  return <main className="min-h-screen">
    <header className="mx-auto flex max-w-[1120px] items-center justify-between px-5 py-5 md:px-9"><Link href="/" className="flex items-center gap-2" aria-label="mealmart home"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#ed6a43] text-xl text-white">m</span><span className="text-[21px] font-black tracking-[-1.3px]">meal<span className="text-[#ed6a43]">mart</span></span></Link><CartButton/></header>
    <div className="mx-auto max-w-[1120px] px-5 pb-16 md:px-9"><Link href="/cart" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64775b]"><ArrowLeft size={14}/> Back to cart</Link><div className="mb-7 mt-4"><p className="text-[10px] font-bold uppercase tracking-[1.6px] text-[#ed6a43]">One last thing</p><h1 className="serif mt-1 text-4xl tracking-[-1px]">Checkout</h1><p className="mt-2 text-sm text-[#858378]">Your cart and offer are saved as you go.</p></div>
      {!ready ? <div role="status" className="h-64 animate-pulse rounded-2xl bg-[#eee8dd]"/> : items.length === 0 ? <section className="rounded-[24px] border border-dashed border-[#ddd4c5] bg-white px-5 py-14 text-center"><h2 className="serif text-2xl">Your cart is empty</h2><p className="mt-2 text-sm text-[#77786e]">Add a dish before heading to checkout.</p><Link href="/#popular" className="mt-5 inline-flex rounded-full bg-[#ed6a43] px-5 py-3 text-xs font-bold text-white">Find something delicious</Link></section> : <form onSubmit={submitOrder} noValidate className="grid items-start gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <div className="space-y-5"><section className="rounded-[22px] border border-[#eee8dd] bg-white p-5 sm:p-6"><div className="mb-5 flex items-start gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#edf1e8] text-[#64775b]"><CheckCircle2 size={17}/></span><div><h2 className="font-bold">Delivery address</h2><p className="mt-1 text-xs text-[#858378]">Where should we bring your order?</p></div></div><div className="grid gap-4 sm:grid-cols-2">{field("fullName", "Full name", { autoComplete: "name" })}{field("phone", "Mobile number", { autoComplete: "tel-national", inputMode: "tel", maxLength: 10 })}<div className="sm:col-span-2">{field("street", "House / flat, street and area", { autoComplete: "street-address" })}</div>{field("city", "City", { autoComplete: "address-level2" })}{field("state", "State", { autoComplete: "address-level1" })}{field("postalCode", "PIN code", { autoComplete: "postal-code", inputMode: "numeric", maxLength: 6 })}<label className="block text-xs font-semibold text-[#52554a] sm:col-span-2">Delivery instructions <span className="font-normal text-[#858378]">(optional)</span><textarea value={address.instructions} onChange={event => updateAddress("instructions", event.target.value)} maxLength={140} rows={2} placeholder="Landmark, gate code or anything helpful" className="mt-1.5 w-full resize-y rounded-xl border border-[#e8e1d4] bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-[#ed6a43]"/></label></div></section>

          <section className="rounded-[22px] border border-[#eee8dd] bg-white p-5 sm:p-6"><div className="mb-4 flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#edf1e8] text-[#64775b]"><ShieldCheck size={17}/></span><div><h2 className="font-bold">Payment method</h2><p className="mt-1 text-xs text-[#858378]">Test mode only — no real payment is collected.</p></div></div><div className="space-y-3"><label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e8e1d4] p-3.5"><input type="radio" name="payment" checked={paymentMethod === "mock-cod"} onChange={() => setPaymentMethod("mock-cod")} className="mt-0.5 accent-[#64775b]"/><span><b className="block text-sm">Pay on delivery (mock)</b><span className="mt-1 block text-xs text-[#858378]">Mark the demo order as payable on arrival.</span></span></label><label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#e8e1d4] p-3.5"><input type="radio" name="payment" checked={paymentMethod === "mock-approved"} onChange={() => setPaymentMethod("mock-approved")} className="mt-0.5 accent-[#64775b]"/><span><b className="block text-sm">Simulate successful payment</b><span className="mt-1 block text-xs text-[#858378]">A mock approval for testing. No card or bank details needed.</span></span></label></div></section>
          {Object.keys(errors).length > 0 && <p role="alert" className="rounded-xl bg-[#fff2ed] px-4 py-3 text-xs text-[#a34f3c]">Please correct the highlighted address fields to continue.</p>}
        </div>
        <aside className="space-y-4 lg:sticky lg:top-5">{couponError && <p role="alert" className="rounded-xl bg-[#fff2ed] px-4 py-3 text-xs text-[#a34f3c]">{couponError} Go back to the cart to update your coupon.</p>}{orderError && <p role="alert" className="rounded-xl bg-[#fff2ed] px-4 py-3 text-xs text-[#a34f3c]">{orderError}</p>}<OrderSummary items={items} couponCode={couponCode}/><button type="submit" disabled={placing || Boolean(couponError)} className="w-full rounded-full bg-[#ed6a43] px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#d95c37] disabled:cursor-wait disabled:opacity-60">{placing ? "Placing your test order…" : "Place mock order"}</button><p className="text-center text-[10px] leading-4 text-[#858378]">This is a demo checkout. No real payment will be processed.</p></aside>
      </form>}</div>
  </main>;
}
