"use client";

import { useState } from "react";
import Link from "next/link";
import { RotateCcw, ShoppingBag } from "lucide-react";

export function ReorderButton({ orderId }: { orderId: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);

  async function reorder() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/account/orders/${encodeURIComponent(orderId)}/reorder`, { method: "POST" });
      const data = await response.json() as { added?: number; unavailable?: number; error?: string };
      if (!response.ok) throw new Error(data.error || "Could not reorder these items.");
      setMessage(`Added ${data.added} item${data.added === 1 ? "" : "s"}${data.unavailable ? `; ${data.unavailable} unavailable item${data.unavailable === 1 ? "" : "s"} skipped` : ""}.`);
      setDone(true);
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : "Could not reorder these items."); setDone(false); }
    finally { setBusy(false); }
  }

  return <div className="flex flex-wrap items-center gap-3"><button type="button" onClick={() => void reorder()} disabled={busy} className="inline-flex items-center gap-2 rounded-full bg-[#64775b] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60"><RotateCcw size={13}/>{busy ? "Adding items…" : "Reorder"}</button>{message && <span role={done ? "status" : "alert"} className={`text-xs ${done ? "text-[#52664a]" : "text-[#a34f3c]"}`}>{message}</span>}{done && <Link href="/cart" className="inline-flex items-center gap-1 text-xs font-bold text-[#ed6a43]"><ShoppingBag size={13}/> View cart</Link>}</div>;
}
