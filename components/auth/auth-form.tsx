"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, Sparkles } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "signin" | "register" }) {
  const router = useRouter();
  const registering = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setSubmitting(true);
    try {
      const response = registering
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim().toLowerCase(), password })
        : await authClient.signIn.email({ email: email.trim().toLowerCase(), password });
      if (response.error) throw new Error(response.error.message || (registering ? "Could not create your account." : "Email or password is incorrect."));
      router.replace("/account"); router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally { setSubmitting(false); }
  }

  return <main className="grid min-h-screen bg-[#fbf8f1] text-[#25281f] lg:grid-cols-[.9fr_1.1fr]">
    <aside className="relative hidden overflow-hidden bg-[#e8ecdf] p-10 lg:flex lg:flex-col lg:justify-between"><Link href="/" className="flex items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#ed6a43] text-xl text-white">m</span><span className="text-[21px] font-black tracking-[-1.3px]">meal<span className="text-[#ed6a43]">mart</span></span></Link><div className="relative z-10 max-w-md"><Sparkles size={22} className="mb-5 text-[#64775b]"/><h1 className="serif text-5xl leading-tight">Good food<br/>feels like <i className="font-normal text-[#64775b]">home.</i></h1><p className="mt-4 text-sm leading-6 text-[#72796b]">Keep your favorite recipes, addresses, and orders together.</p></div><span className="text-xs text-[#72796b]">MealMart · a little joy, delivered daily</span><div className="absolute -bottom-20 -right-16 h-80 w-80 rounded-full border-[44px] border-white/30"/></aside>
    <section className="flex min-h-screen flex-col px-5 py-6 sm:px-10 lg:px-16"><header className="flex items-center justify-between"><Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-[#64775b]"><ArrowLeft size={14}/> Back to MealMart</Link><Link href={registering ? "/signin" : "/register"} className="text-xs font-bold text-[#64775b] hover:text-[#ed6a43]">{registering ? "Sign in" : "Create account"}</Link></header><div className="mx-auto my-auto w-full max-w-[420px] py-12"><p className="text-[10px] font-bold uppercase tracking-[1.6px] text-[#ed6a43]">{registering ? "Your table is ready" : "Welcome back"}</p><h2 className="serif mt-2 text-4xl tracking-[-1px]">{registering ? "Join the good stuff." : "Good to see you."}</h2><p className="mt-2 text-sm leading-6 text-[#77786e]">{registering ? "Create an account to keep your MealMart details close." : "Sign in to pick up where you left off."}</p>
      <form onSubmit={submit} className="mt-7 space-y-4">{registering && <label className="block text-xs font-semibold">Name<input required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={event => setName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#e8e1d4] bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-[#64775b]"/></label>}<label className="block text-xs font-semibold">Email<input required type="email" maxLength={254} autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#e8e1d4] bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-[#64775b]"/></label><label className="block text-xs font-semibold">Password<input required type="password" minLength={registering ? 10 : 1} maxLength={128} autoComplete={registering ? "new-password" : "current-password"} value={password} onChange={event => setPassword(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#e8e1d4] bg-white px-3.5 py-3 text-sm font-normal outline-none focus:border-[#64775b]"/>{registering && <span className="mt-1 block text-[10px] font-normal text-[#858378]">Use at least 10 characters.</span>}</label>{error && <p role="alert" className="rounded-xl bg-[#fff2ed] px-4 py-3 text-xs leading-5 text-[#a34f3c]">{error}</p>}<button disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ed6a43] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#d95c37] disabled:opacity-60">{submitting && <LoaderCircle size={15} className="animate-spin"/>}{submitting ? "One moment…" : registering ? "Create my account" : "Sign in"}</button></form><p className="mt-5 text-center text-[10px] leading-4 text-[#858378]">Your account data is stored securely for your MealMart profile.</p></div><footer className="mt-auto py-4 text-center text-[10px] text-[#858378]">By continuing, you agree to use this demo application responsibly.</footer></section>
  </main>;
}
