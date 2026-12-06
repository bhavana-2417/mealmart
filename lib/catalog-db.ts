import type { MenuItem } from "@/lib/menu";
import type { Restaurant } from "@/lib/restaurants";

type RestaurantRow = Omit<Restaurant, "cuisines" | "dishes"> & { cuisines: string; dishes: string };
type MenuItemRow = Omit<MenuItem, "sizes" | "addOns"> & { sizes: string | null; addOns: string | null };

function parseArray<T>(value: string | null, fallback: T[]): T[] {
  if (!value) return fallback;
  try { const parsed: unknown = JSON.parse(value); return Array.isArray(parsed) ? parsed as T[] : fallback; } catch { return fallback; }
}

export function toRestaurant(row: RestaurantRow): Restaurant {
  return { ...row, cuisines: parseArray(row.cuisines, []), dishes: parseArray(row.dishes, []) };
}

export function toMenuItem(row: MenuItemRow): MenuItem {
  return { id: row.id, category: row.category, name: row.name, description: row.description, price: row.price, vegetarian: row.vegetarian, image: row.image, sizes: parseArray(row.sizes, []), addOns: parseArray(row.addOns, []) };
}
