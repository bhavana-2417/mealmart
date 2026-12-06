export type Restaurant = {
  id: string;
  name: string;
  cuisines: string[];
  rating: number;
  deliveryMinutes: number;
  priceForTwo: number;
  vegetarianOptions: boolean;
  dishes: string[];
  image: string;
  badge: string;
  location: string;
};

export type RestaurantFilters = {
  query: string;
  cuisine: string;
  minimumRating: number;
  vegetarianOnly: boolean;
  priceRange: "all" | "budget" | "mid" | "premium";
};

export const restaurants: Restaurant[] = [
  { id: "olive-thyme", name: "Olive & Thyme", cuisines: ["Italian", "Mediterranean"], rating: 4.8, deliveryMinutes: 24, priceForTwo: 650, vegetarianOptions: true, dishes: ["Creamy pesto gnocchi", "Margherita pizza", "Truffle mushroom pasta"], image: "photo-1473093295043-cdd812d0e601", badge: "Neighborhood favorite", location: "12th Main, Indiranagar" },
  { id: "goodside-diner", name: "Goodside Diner", cuisines: ["American", "Burgers"], rating: 4.6, deliveryMinutes: 29, priceForTwo: 550, vegetarianOptions: true, dishes: ["Smash burger", "Crispy fries", "Veggie stack burger"], image: "photo-1568901346375-23c9450c58cd", badge: "Crowd favorite", location: "100 Feet Road, Indiranagar" },
  { id: "little-earth", name: "Little Earth Kitchen", cuisines: ["Healthy", "Salads"], rating: 4.9, deliveryMinutes: 22, priceForTwo: 500, vegetarianOptions: true, dishes: ["Rainbow nourish bowl", "Avocado toast", "Roasted pumpkin salad"], image: "photo-1512621776951-a57141f2eefd", badge: "Fresh pick", location: "CMH Road, Indiranagar" },
  { id: "wok-this-way", name: "Wok This Way", cuisines: ["Asian", "Chinese"], rating: 4.5, deliveryMinutes: 31, priceForTwo: 700, vegetarianOptions: true, dishes: ["Chili garlic noodles", "Paneer bao", "Crispy tofu bowl"], image: "photo-1569718212165-3a8278d5f624", badge: "Wok-fired goodness", location: "12th Main, Indiranagar" },
  { id: "dosa-darling", name: "Dosa Darling", cuisines: ["South Indian", "Indian"], rating: 4.7, deliveryMinutes: 26, priceForTwo: 350, vegetarianOptions: true, dishes: ["Masala dosa", "Idli sambar", "Ghee podi dosa"], image: "photo-1630383249896-424e482df921", badge: "Made fresh", location: "HAL 2nd Stage, Indiranagar" },
  { id: "saffron-table", name: "The Saffron Table", cuisines: ["North Indian", "Indian"], rating: 4.3, deliveryMinutes: 35, priceForTwo: 850, vegetarianOptions: true, dishes: ["Paneer tikka", "Butter chicken", "Dal makhani"], image: "photo-1546833999-b9f581a1996d", badge: "Slow cooked", location: "100 Feet Road, Indiranagar" },
  { id: "sugar-crumb", name: "Sugar & Crumb", cuisines: ["Desserts", "Bakery"], rating: 4.6, deliveryMinutes: 20, priceForTwo: 400, vegetarianOptions: true, dishes: ["Chocolate fudge cake", "Strawberry tart", "Butter croissant"], image: "photo-1578985545062-69928b1d9587", badge: "A sweet moment", location: "Indiranagar, Bengaluru" },
  { id: "sushi-garden", name: "Sushi Garden", cuisines: ["Japanese", "Asian"], rating: 4.8, deliveryMinutes: 38, priceForTwo: 1100, vegetarianOptions: true, dishes: ["Avocado maki", "Salmon nigiri", "Crispy tempura"], image: "photo-1579871494447-9811cf80d66c", badge: "Chef's selection", location: "Indiranagar, Bengaluru" },
  { id: "taco-loco", name: "Taco Loco", cuisines: ["Mexican", "Street food"], rating: 4.2, deliveryMinutes: 27, priceForTwo: 600, vegetarianOptions: false, dishes: ["Chicken tacos", "Loaded nachos", "Smoky pulled pork burrito"], image: "photo-1551504734-5ee1c4a1479b", badge: "Big flavor", location: "CMH Road, Indiranagar" },
];

export const cuisineOptions = Array.from(new Set(restaurants.flatMap(restaurant => restaurant.cuisines))).sort();

export function filterRestaurants(items: Restaurant[], filters: RestaurantFilters) {
  const normalizedQuery = filters.query.trim().toLocaleLowerCase();
  return items.filter(restaurant => {
    const matchesQuery = !normalizedQuery || [restaurant.name, ...restaurant.cuisines, ...restaurant.dishes].some(value => value.toLocaleLowerCase().includes(normalizedQuery));
    const matchesCuisine = !filters.cuisine || restaurant.cuisines.includes(filters.cuisine);
    const matchesRating = restaurant.rating >= filters.minimumRating;
    const matchesVegetarian = !filters.vegetarianOnly || restaurant.vegetarianOptions;
    const matchesPrice = filters.priceRange === "all" || (filters.priceRange === "budget" && restaurant.priceForTwo <= 500) || (filters.priceRange === "mid" && restaurant.priceForTwo > 500 && restaurant.priceForTwo <= 800) || (filters.priceRange === "premium" && restaurant.priceForTwo > 800);
    return matchesQuery && matchesCuisine && matchesRating && matchesVegetarian && matchesPrice;
  });
}
