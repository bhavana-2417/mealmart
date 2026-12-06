import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AccountDashboard } from "@/components/account/account-dashboard";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";
export default async function AccountPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/signin?callbackURL=/account");
  return <AccountDashboard/>;
}
