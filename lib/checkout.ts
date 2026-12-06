import type { CartItem, DeliveryAddress, OrderTotals } from "./cart";

export const DELIVERY_FEE = 39;
export const TAX_RATE = 0.05;

export const coupons = [
  { code: "MEAL10", label: "10% off up to ₹150", minimum: 299, kind: "percent" as const, value: 10, cap: 150 },
  { code: "FIRST50", label: "₹50 off your order", minimum: 399, kind: "flat" as const, value: 50, cap: 50 },
  { code: "FREESHIP", label: "Free delivery", minimum: 199, kind: "delivery" as const, value: 0, cap: 0 },
];

export function findCoupon(code: string) {
  return coupons.find(coupon => coupon.code === code.trim().toUpperCase()) ?? null;
}

export function calculateOrderTotals(items: CartItem[], couponCode: string | null): OrderTotals {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const coupon = couponCode ? findCoupon(couponCode) : null;
  const couponApplies = Boolean(coupon && subtotal >= coupon.minimum);
  const discount = couponApplies && coupon?.kind !== "delivery"
    ? coupon?.kind === "percent" ? Math.min(Math.round(subtotal * coupon.value / 100), coupon.cap) : coupon?.value ?? 0
    : 0;
  const deliveryFee = subtotal === 0 || (couponApplies && coupon?.kind === "delivery") ? 0 : DELIVERY_FEE;
  const taxes = subtotal === 0 ? 0 : Math.round(subtotal * TAX_RATE);
  return { subtotal, deliveryFee, taxes, discount, total: subtotal + deliveryFee + taxes - discount };
}

export function getCouponError(code: string, subtotal: number) {
  const coupon = findCoupon(code);
  if (!coupon) return "That coupon code isn’t available. Try MEAL10, FIRST50 or FREESHIP.";
  if (subtotal < coupon.minimum) return `Add ₹${coupon.minimum - subtotal} more to use ${coupon.code}.`;
  return "";
}

export type AddressErrors = Partial<Record<keyof DeliveryAddress, string>>;

export function validateDeliveryAddress(address: DeliveryAddress): AddressErrors {
  const errors: AddressErrors = {};
  if (address.fullName.trim().length < 2) errors.fullName = "Enter the recipient’s name.";
  if (!/^[6-9]\d{9}$/.test(address.phone.trim())) errors.phone = "Enter a valid 10-digit Indian mobile number.";
  if (address.street.trim().length < 8) errors.street = "Enter a complete street address (at least 8 characters).";
  if (address.city.trim().length < 2) errors.city = "Enter a valid city.";
  if (address.state.trim().length < 2) errors.state = "Enter a valid state.";
  if (!/^\d{6}$/.test(address.postalCode.trim())) errors.postalCode = "Enter a valid 6-digit PIN code.";
  return errors;
}
