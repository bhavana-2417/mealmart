"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookHeart, ClipboardList, MapPin, Plus, Trash2, UserRound } from "lucide-react";
import { CartButton } from "@/components/cart/cart-button";
import { AccountNavigation } from "@/components/auth/account-navigation";
import type { DeliveryAddress } from "@/lib/cart";

type SavedAddress = DeliveryAddress & { id: string; label: string; isDefault: boolean };
type Profile = { id: string; name: string; email: string; createdAt: string };
const empty: DeliveryAddress = { fullName: "", phone: "", street: "", city: "", state: "", postalCode: "", instructions: "" };

export function AccountDashboard() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [form, setForm] = useState(empty);
  const [label, setLabel] = useState("Home");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true); setError("");
    try {
      const [profileResponse, addressResponse] = await Promise.all([fetch("/api/account/profile"), fetch("/api/account/addresses")]);
      if (!profileResponse.ok || !addressResponse.ok) throw new Error("Could not load account data.");
      const [profileData, addressData] = await Promise.all([profileResponse.json(), addressResponse.json()]) as [Profile, SavedAddress[]];
      setProfile(profileData); setName(profileData.name); setAddresses(addressData);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load your account."); }
    finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice("");
    try {
      const response = await fetch("/api/account/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not update profile.");
      setProfile(current => current ? { ...current, name: data.name } : current); setName(data.name); setNotice("Profile updated.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update your profile."); }
  }

  async function addAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setNotice("");
    try {
      const response = await fetch("/api/account/addresses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, label }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Check the address details.");
      setAddresses(current => [...current.map(item => data.isDefault ? { ...item, isDefault: false } : item), data]); setForm(empty); setLabel("Home"); setNotice("Address saved.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save that address."); }
  }

  async function updateAddress(id: string, action: "default" | "delete") {
    setError(""); setNotice("");
    try {
      const response = await fetch(`/api/account/addresses/${id}`, action === "default" ? { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isDefault: true }) } : { method: "DELETE" });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not update that address.");
      await load(); setNotice(action === "default" ? "Default address updated." : "Address removed.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update that address."); }
  }

  const fields: { key: keyof DeliveryAddress; label: string; max?: number; type?: string }[] = [
    { key: "fullName", label: "Recipient name", max: 80 }, { key: "phone", label: "Mobile number", max: 10 },
    { key: "street", label: "House, street and area", max: 160 }, { key: "city", label: "City", max: 60 },
    { key: "state", label: "State", max: 60 }, { key: "postalCode", label: "PIN code", max: 6 },
  ];

  return <main className="min-h-screen bg-[#fbf8f1]"><header className="mx-auto flex max-w-[1050px] items-center justify-between px-5 py-5 md:px-9"><Link href="/" className="font-black tracking-[-1px]">meal<span className="text-[#ed6a43]">mart</span></Link><nav className="flex items-center gap-3"><Link href="/account/orders" className="hidden text-xs font-semibold text-[#64775b] sm:inline">Orders</Link><CartButton/><AccountNavigation/></nav></header><div className="mx-auto max-w-[1050px] px-5 pb-16 md:px-9"><p className="text-[10px] font-bold uppercase tracking-[1.5px] text-[#ed6a43]">Your MealMart</p><h1 className="serif mt-1 text-4xl">Account & addresses</h1><div className="mt-5 flex flex-wrap gap-2"><Link href="/account/orders" className="inline-flex items-center gap-2 rounded-full border border-[#e8e1d4] bg-white px-4 py-2.5 text-xs font-bold"><ClipboardList size={14}/> Order history</Link><Link href="/account/recipes" className="inline-flex items-center gap-2 rounded-full border border-[#e8e1d4] bg-white px-4 py-2.5 text-xs font-bold"><BookHeart size={14}/> Saved recipes</Link></div>
      {error && <p role="alert" className="mt-5 rounded-xl bg-[#fff2ed] px-4 py-3 text-xs text-[#a34f3c]">{error}<button type="button" onClick={() => void load()} className="ml-2 font-bold underline">Retry</button></p>}{notice && <p role="status" className="mt-5 rounded-xl bg-[#edf1e8] px-4 py-3 text-xs font-semibold text-[#52664a]">{notice}</p>}
      {loading ? <div role="status" className="mt-6 h-60 animate-pulse rounded-2xl bg-[#eee8dd]"/> : <div className="mt-6 grid items-start gap-5 lg:grid-cols-2"><section className="rounded-[22px] border border-[#eee8dd] bg-white p-5 sm:p-6"><div className="mb-4 flex items-center gap-2"><UserRound size={18} className="text-[#64775b]"/><h2 className="serif text-2xl">Profile</h2></div><form onSubmit={saveProfile} className="space-y-4"><label className="block text-xs font-semibold">Name<input required minLength={2} maxLength={80} value={name} onChange={event => setName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#e8e1d4] px-3.5 py-3 text-sm font-normal outline-none focus:border-[#64775b]"/></label><label className="block text-xs font-semibold">Email<input readOnly value={profile?.email ?? ""} className="mt-1.5 w-full rounded-xl border border-[#eee8dd] bg-[#f6f2e9] px-3.5 py-3 text-sm font-normal text-[#858378]"/></label><button className="rounded-full bg-[#64775b] px-5 py-3 text-xs font-bold text-white">Save profile</button></form></section>
        <section className="rounded-[22px] border border-[#eee8dd] bg-white p-5 sm:p-6"><div className="mb-4 flex items-center gap-2"><MapPin size={18} className="text-[#ed6a43]"/><h2 className="serif text-2xl">Delivery addresses</h2></div>{addresses.length === 0 ? <p className="mb-4 rounded-xl bg-[#f6f2e9] p-3 text-xs text-[#77786e]">No saved addresses yet.</p> : <div className="mb-5 space-y-2">{addresses.map(address => <article key={address.id} className="rounded-xl bg-[#fbf8f1] p-3"><div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><b className="text-xs">{address.label}</b>{address.isDefault && <span className="rounded-full bg-[#edf1e8] px-2 py-1 text-[9px] font-bold text-[#52664a]">Default</span>}</div><p className="mt-1 text-xs leading-5 text-[#66675e]">{address.fullName} · {address.phone}<br/>{address.street}, {address.city}, {address.state} {address.postalCode}</p></div><button type="button" onClick={() => void updateAddress(address.id, "delete")} aria-label={`Remove ${address.label} address`} className="text-[#a34f3c]"><Trash2 size={15}/></button></div>{!address.isDefault && <button type="button" onClick={() => void updateAddress(address.id, "default")} className="mt-2 text-[10px] font-bold text-[#64775b]">Make default</button>}</article>)}</div>}
          <form onSubmit={addAddress} className="border-t border-[#f0ece5] pt-4"><h3 className="mb-3 inline-flex items-center gap-1.5 text-xs font-bold"><Plus size={14}/> Add an address</h3><label className="mb-3 block text-xs font-semibold">Label<input value={label} maxLength={30} onChange={event => setLabel(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#e8e1d4] px-3 py-2.5 text-sm font-normal"/></label><div className="grid gap-3 sm:grid-cols-2">{fields.map(field => <label key={field.key} className={`block text-xs font-semibold ${field.key === "street" ? "sm:col-span-2" : ""}`}>{field.label}<input required maxLength={field.max} type={field.type ?? "text"} inputMode={field.key === "phone" || field.key === "postalCode" ? "numeric" : undefined} value={form[field.key]} onChange={event => setForm(current => ({ ...current, [field.key]: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-[#e8e1d4] px-3 py-2.5 text-sm font-normal outline-none focus:border-[#64775b]"/></label>)}</div><label className="mt-3 block text-xs font-semibold">Delivery instructions <span className="font-normal text-[#858378]">(optional)</span><textarea maxLength={140} rows={2} value={form.instructions} onChange={event => setForm(current => ({ ...current, instructions: event.target.value }))} className="mt-1.5 w-full rounded-xl border border-[#e8e1d4] px-3 py-2.5 text-sm font-normal"/></label><button className="mt-4 rounded-full bg-[#ed6a43] px-5 py-3 text-xs font-bold text-white">Save address</button></form></section></div>}
      {profile && <p className="mt-5 text-[10px] text-[#858378]">Member since {new Date(profile.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}.</p>}
    </div></main>;
}
