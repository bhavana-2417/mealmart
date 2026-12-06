export type CartItem = {
  key: string;
  restaurantId: string;
  restaurantName: string;
  itemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  choices: string[];
};

export type NewCartItem = Omit<CartItem, "key" | "quantity">;

export type DeliveryAddress = {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  instructions: string;
};

export type OrderTotals = { subtotal: number; deliveryFee: number; taxes: number; discount: number; total: number };

export type OrderRecord = {
  id: string;
  status?: string;
  items: CartItem[];
  address: DeliveryAddress;
  paymentMethod: "mock-cod" | "mock-approved";
  couponCode: string | null;
  totals: OrderTotals;
  placedAt: string;
};

export function addToCartItems(current: CartItem[], item: NewCartItem): CartItem[] {
  const key = `${item.restaurantId}:${item.itemId}:${[...item.choices].sort().join("|")}`;
  const existing = current.find(line => line.key === key);
  return existing
    ? current.map(line => line.key === key ? { ...line, quantity: line.quantity + 1 } : line)
    : [...current, { ...item, key, quantity: 1 }];
}

export function updateCartQuantity(current: CartItem[], key: string, quantity: number) {
  if (quantity < 1) return current.filter(item => item.key !== key);
  return current.map(item => item.key === key ? { ...item, quantity } : item);
}

export function removeCartItem(current: CartItem[], key: string) {
  return current.filter(item => item.key !== key);
}
