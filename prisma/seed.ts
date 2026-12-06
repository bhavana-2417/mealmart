import { PrismaClient } from "@prisma/client";
import { menuByRestaurant } from "../lib/menu.ts";
import { restaurants } from "../lib/restaurants.ts";

const prisma = new PrismaClient();

async function seed() {
  for (const restaurant of restaurants) {
    await prisma.restaurant.upsert({
      where: { id: restaurant.id },
      update: { name: restaurant.name, cuisines: JSON.stringify(restaurant.cuisines), rating: restaurant.rating, deliveryMinutes: restaurant.deliveryMinutes, priceForTwo: restaurant.priceForTwo, vegetarianOptions: restaurant.vegetarianOptions, dishes: JSON.stringify(restaurant.dishes), image: restaurant.image, badge: restaurant.badge, location: restaurant.location },
      create: { id: restaurant.id, name: restaurant.name, cuisines: JSON.stringify(restaurant.cuisines), rating: restaurant.rating, deliveryMinutes: restaurant.deliveryMinutes, priceForTwo: restaurant.priceForTwo, vegetarianOptions: restaurant.vegetarianOptions, dishes: JSON.stringify(restaurant.dishes), image: restaurant.image, badge: restaurant.badge, location: restaurant.location },
    });
    for (const item of (menuByRestaurant[restaurant.id] ?? [])) {
      await prisma.menuItem.upsert({
        where: { id: item.id },
        update: { restaurantId: restaurant.id, category: item.category, name: item.name, description: item.description, price: item.price, vegetarian: item.vegetarian, image: item.image, sizes: item.sizes ? JSON.stringify(item.sizes) : null, addOns: item.addOns ? JSON.stringify(item.addOns) : null },
        create: { id: item.id, restaurantId: restaurant.id, category: item.category, name: item.name, description: item.description, price: item.price, vegetarian: item.vegetarian, image: item.image, sizes: item.sizes ? JSON.stringify(item.sizes) : null, addOns: item.addOns ? JSON.stringify(item.addOns) : null },
      });
    }
  }
  console.log(`Seeded ${restaurants.length} restaurants and ${Object.values(menuByRestaurant).flat().length} menu items.`);
}

seed().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => prisma.$disconnect());
