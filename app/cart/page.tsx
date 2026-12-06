import type { Metadata } from "next";
import { CartPage } from "@/components/cart/cart-page";

export const metadata: Metadata = { title: "Your cart | mealmart" };

export default function CartRoute() {
  return <CartPage/>;
}
