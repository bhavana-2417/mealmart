"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { addToCartItems, removeCartItem, updateCartQuantity, type CartItem, type DeliveryAddress, type NewCartItem, type OrderRecord } from "@/lib/cart";
import { authClient } from "@/lib/auth-client";

type CartContextValue = {
  items: CartItem[];
  addItem: (item: NewCartItem) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  couponCode: string | null;
  setCouponCode: (code: string | null) => void;
  lastOrder: OrderRecord | null;
  placeOrder: (address: DeliveryAddress, method: OrderRecord["paymentMethod"]) => Promise<OrderRecord | null>;
  ready: boolean;
  syncError: string;
};
const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "mealmart-cart-v1";
const COUPON_KEY = "mealmart-coupon-v1";
const ORDER_KEY = "mealmart-last-order-v1";
const CART_OWNER_KEY = "mealmart-cart-owner-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [localReady, setLocalReady] = useState(false);
  const [serverReady, setServerReady] = useState(false);
  const [syncError, setSyncError] = useState("");
  const { data: session, isPending: authPending } = authClient.useSession();
  const userId = session?.user.id ?? null;
  const previousUserId = useRef<string | null>(null);
  const ready = localReady && !authPending && serverReady;

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setItems(JSON.parse(stored) as CartItem[]);
      const storedCoupon = window.localStorage.getItem(COUPON_KEY);
      if (storedCoupon) setCouponCode(storedCoupon);
      const storedOrder = window.localStorage.getItem(ORDER_KEY);
      if (storedOrder) setLastOrder(JSON.parse(storedOrder) as OrderRecord);
    } catch {
      try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* Storage may be unavailable. */ }
    } finally { setLocalReady(true); }
  }, []);

  useEffect(() => {
    if (!localReady) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* The in-memory cart still works without storage. */ }
  }, [items, localReady]);

  useEffect(() => {
    if (!localReady) return;
    try { if (couponCode) window.localStorage.setItem(COUPON_KEY, couponCode); else window.localStorage.removeItem(COUPON_KEY); } catch { /* Coupon state remains available this session. */ }
  }, [couponCode, localReady]);

  useEffect(() => {
    if (localReady && lastOrder) try { window.localStorage.setItem(ORDER_KEY, JSON.stringify(lastOrder)); } catch { /* Confirmation remains available this session. */ }
  }, [lastOrder, localReady]);

  useEffect(() => {
    if (!localReady || authPending) return;
    const oldUserId = previousUserId.current;
    previousUserId.current = userId;
    if (!userId) {
      if (oldUserId) try { window.localStorage.setItem(CART_OWNER_KEY, ""); } catch { /* Keep the guest cart usable. */ }
      setServerReady(true);
      return;
    }
    setServerReady(false); setSyncError("");
    const sameOwner = window.localStorage.getItem(CART_OWNER_KEY) === userId;
    const controller = new AbortController();
    fetch("/api/account/cart", {
      method: sameOwner ? "GET" : "POST",
      headers: sameOwner ? undefined : { "Content-Type": "application/json" },
      body: sameOwner ? undefined : JSON.stringify({ items, couponCode }),
      signal: controller.signal,
    }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not restore your account cart.");
      setItems(Array.isArray(data.items) ? data.items as CartItem[] : []);
      setCouponCode(typeof data.couponCode === "string" ? data.couponCode : null);
      window.localStorage.setItem(CART_OWNER_KEY, userId);
    }).catch(cause => {
      if (!controller.signal.aborted) setSyncError(cause instanceof Error ? cause.message : "Your account cart could not sync. The local cart is still available.");
    }).finally(() => { if (!controller.signal.aborted) setServerReady(true); });
    return () => controller.abort();
  // Sync once per authenticated identity; cart edits are saved below.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localReady, authPending, userId]);

  useEffect(() => {
    if (!ready || !userId) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch("/api/account/cart", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items, couponCode }), signal: controller.signal })
        .then(async response => { if (!response.ok) { const data = await response.json(); throw new Error(data.error || "Could not save your cart."); } setSyncError(""); })
        .catch(cause => { if (!controller.signal.aborted) setSyncError(cause instanceof Error ? cause.message : "Your cart could not sync just now."); });
    }, 120);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [items, couponCode, ready, userId]);

  const addItem = useCallback((item: NewCartItem) => setItems(current => addToCartItems(current, item)), []);
  const setQuantity = useCallback((key: string, quantity: number) => setItems(current => updateCartQuantity(current, key, quantity)), []);
  const removeItem = useCallback((key: string) => setItems(current => removeCartItem(current, key)), []);
  const clearCart = useCallback(() => { setItems([]); setCouponCode(null); }, []);

  const placeOrder = useCallback(async (address: DeliveryAddress, method: OrderRecord["paymentMethod"]) => {
    if (items.length === 0) return null;
    if (userId) {
      const response = await fetch("/api/account/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address, paymentMethod: method }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not place your order. Your cart is still saved.");
      const order = data as OrderRecord;
      setLastOrder(order); setItems([]); setCouponCode(null);
      return order;
    }
    const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items, address, paymentMethod: method, couponCode }) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not place your order. Your cart is still saved.");
    const order = data as OrderRecord;
    setLastOrder(order); setItems([]); setCouponCode(null);
    return order;
  }, [items, couponCode, userId]);

  const value = useMemo(() => ({
    items, addItem, setQuantity, removeItem, clearCart,
    itemCount: items.reduce((count, item) => count + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    couponCode, setCouponCode, lastOrder, placeOrder, ready, syncError,
  }), [items, addItem, setQuantity, removeItem, clearCart, couponCode, lastOrder, placeOrder, ready, syncError]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}
