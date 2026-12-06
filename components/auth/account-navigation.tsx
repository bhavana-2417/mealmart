"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AccountNavigation() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  if (isPending) return null;
  if (!session) return <Link href="/signin" className="rounded-full bg-[#25281f] px-4 py-2.5 text-xs font-bold text-white sm:px-5">Sign in</Link>;
  return <div className="flex items-center gap-2"><Link href="/account" className="hidden text-xs font-bold text-[#64775b] hover:text-[#ed6a43] sm:block">Hi, {session.user.name.split(" ")[0]}</Link><button type="button" onClick={async () => { await authClient.signOut(); router.refresh(); }} className="rounded-full bg-[#25281f] px-4 py-2.5 text-xs font-bold text-white">Sign out</button></div>;
}
