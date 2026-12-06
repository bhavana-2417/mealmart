export type MenuItem = {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  vegetarian: boolean;
  image: string;
  sizes?: { name: string; price: number }[];
  addOns?: { name: string; price: number }[];
};

export const menuCategoryOrder = ["Starters", "Main Course", "Biryani", "Desserts", "Beverages"];

export function filterMenuItems(menu: MenuItem[], query: string, category: string) {
  const term = query.trim().toLocaleLowerCase();
  return menu.filter(item => (!category || item.category === category) && (!term || `${item.name} ${item.description} ${item.category}`.toLocaleLowerCase().includes(term)));
}

export function calculateMenuItemPrice(item: MenuItem, selectedSize: string, selectedAddOns: string[]) {
  const sizePrice = item.sizes?.find(size => size.name === selectedSize)?.price ?? 0;
  const addOnPrice = selectedAddOns.reduce((sum, name) => sum + (item.addOns?.find(addOn => addOn.name === name)?.price ?? 0), 0);
  return item.price + sizePrice + addOnPrice;
}

export const menuByRestaurant: Record<string, MenuItem[]> = {
  "olive-thyme": [
    { id: "olive-bruschetta", category: "Starters", name: "Tomato basil bruschetta", description: "Grilled sourdough, sweet tomatoes, basil and a drizzle of olive oil.", price: 220, vegetarian: true, image: "photo-1572695157366-5e585ab2b69f" },
    { id: "olive-gnocchi", category: "Main Course", name: "Creamy pesto gnocchi", description: "Pillowy potato gnocchi tossed in house basil pesto and parmesan.", price: 349, vegetarian: true, image: "photo-1473093295043-cdd812d0e601", sizes: [{ name: "Regular", price: 0 }, { name: "Large", price: 100 }], addOns: [{ name: "Extra parmesan", price: 35 }, { name: "Garlic bread", price: 75 }] },
    { id: "olive-pasta", category: "Main Course", name: "Truffle mushroom pasta", description: "Creamy tagliatelle with roasted mushrooms and a hint of truffle.", price: 379, vegetarian: true, image: "photo-1551183053-bf91a1d81141" },
    { id: "olive-tiramisu", category: "Desserts", name: "Classic tiramisu", description: "Espresso-soaked sponge layered with mascarpone cream.", price: 190, vegetarian: true, image: "photo-1571877227200-a0d98ea607e9" },
    { id: "olive-lemonade", category: "Beverages", name: "Rosemary lemonade", description: "Fresh lemon, a touch of honey and garden rosemary.", price: 120, vegetarian: true, image: "photo-1513558161293-cdaf765edfd7" },
  ],
  "goodside-diner": [
    { id: "goodside-wings", category: "Starters", name: "Smoky BBQ wings", description: "Slow-baked chicken wings tossed in our sticky house BBQ glaze.", price: 289, vegetarian: false, image: "photo-1527477396000-e27163b481c2" },
    { id: "goodside-burger", category: "Main Course", name: "The Goodside smash burger", description: "Double smashed patty, cheddar, pickles and diner sauce on a toasted bun.", price: 329, vegetarian: false, image: "photo-1568901346375-23c9450c58cd", sizes: [{ name: "Single patty", price: 0 }, { name: "Double patty", price: 110 }], addOns: [{ name: "Cheddar slice", price: 35 }, { name: "Crispy fries", price: 90 }] },
    { id: "goodside-veggie", category: "Main Course", name: "Veggie stack burger", description: "Crispy chickpea patty with lettuce, tomato and herby mayo.", price: 279, vegetarian: true, image: "photo-1520072959219-c595dc870360" },
    { id: "goodside-brownie", category: "Desserts", name: "Warm fudge brownie", description: "A rich chocolate brownie baked in-house every morning.", price: 159, vegetarian: true, image: "photo-1606313564200-e75d5e30476c" },
    { id: "goodside-shake", category: "Beverages", name: "Vanilla bean shake", description: "Thick vanilla milkshake finished with whipped cream.", price: 179, vegetarian: true, image: "photo-1572490122747-3968b75cc699" },
  ],
  "little-earth": [
    { id: "earth-hummus", category: "Starters", name: "Garden hummus plate", description: "Silky chickpea hummus, seasonal crudités and warm pita.", price: 189, vegetarian: true, image: "photo-1577906096429-f73c2c312435" },
    { id: "earth-bowl", category: "Main Course", name: "Rainbow nourish bowl", description: "Quinoa, avocado, crunchy greens and citrus tahini dressing.", price: 279, vegetarian: true, image: "photo-1512621776951-a57141f2eefd", sizes: [{ name: "Regular", price: 0 }, { name: "Large", price: 90 }], addOns: [{ name: "Grilled tofu", price: 70 }, { name: "Avocado", price: 60 }] },
    { id: "earth-salad", category: "Main Course", name: "Roasted pumpkin salad", description: "Warm pumpkin, baby spinach, toasted seeds and feta.", price: 259, vegetarian: true, image: "photo-1512621776951-a57141f2eefd" },
    { id: "earth-pudding", category: "Desserts", name: "Cacao chia pudding", description: "Overnight chia with cacao, banana and toasted coconut.", price: 149, vegetarian: true, image: "photo-1490474418585-ba9bad8fd0ea" },
    { id: "earth-juice", category: "Beverages", name: "Green garden juice", description: "A bright blend of apple, cucumber, mint and lime.", price: 139, vegetarian: true, image: "photo-1534353473418-4cfa6c56fd38" },
  ],
  "wok-this-way": [
    { id: "wok-dumplings", category: "Starters", name: "Crispy vegetable dumplings", description: "Pan-fried dumplings with cabbage, shiitake and ginger soy.", price: 229, vegetarian: true, image: "photo-1563245372-f21724e3856d" },
    { id: "wok-noodles", category: "Main Course", name: "Chili garlic noodles", description: "Wok-tossed noodles with roasted chili, garlic and spring onion.", price: 279, vegetarian: true, image: "photo-1569718212165-3a8278d5f624", sizes: [{ name: "Regular", price: 0 }, { name: "Large", price: 80 }], addOns: [{ name: "Crispy tofu", price: 65 }, { name: "Fried egg", price: 35 }] },
    { id: "wok-chicken-rice", category: "Main Course", name: "Ginger chicken rice bowl", description: "Steamed rice with wok-seared chicken and ginger scallion sauce.", price: 319, vegetarian: false, image: "photo-1512058564366-18510be2db19" },
    { id: "wok-brownie", category: "Desserts", name: "Matcha sesame cake", description: "Soft matcha sponge with black sesame cream.", price: 169, vegetarian: true, image: "photo-1578985545062-69928b1d9587" },
    { id: "wok-iced-tea", category: "Beverages", name: "Yuzu iced tea", description: "Chilled tea with bright yuzu citrus and a little sweetness.", price: 119, vegetarian: true, image: "photo-1556679343-c7306c1976bc" },
  ],
  "dosa-darling": [
    { id: "dosa-idli", category: "Starters", name: "Mini idli sambar", description: "Soft bite-sized idlis served in a bowl of homestyle sambar.", price: 129, vegetarian: true, image: "photo-1589301760014-d929f3979dbc" },
    { id: "dosa-masala", category: "Main Course", name: "Golden masala dosa", description: "Crisp fermented rice crepe filled with spiced potato masala.", price: 189, vegetarian: true, image: "photo-1630383249896-424e482df921", sizes: [{ name: "Classic", price: 0 }, { name: "Ghee roast", price: 45 }], addOns: [{ name: "Extra chutney", price: 25 }, { name: "Vada", price: 45 }] },
    { id: "dosa-podi", category: "Main Course", name: "Ghee podi dosa", description: "Crisp dosa dusted with house podi and finished with ghee.", price: 209, vegetarian: true, image: "photo-1630383249896-424e482df921" },
    { id: "dosa-kesari", category: "Desserts", name: "Kesari bath", description: "Warm semolina pudding scented with saffron and cardamom.", price: 99, vegetarian: true, image: "photo-1605197584577-9d7c1e4c7ad7" },
    { id: "dosa-filter", category: "Beverages", name: "Filter coffee", description: "Strong South Indian coffee with frothy steamed milk.", price: 69, vegetarian: true, image: "photo-1461023058943-07fcbe16d735" },
  ],
  "saffron-table": [
    { id: "saffron-tikka", category: "Starters", name: "Paneer tikka", description: "Chargrilled paneer, peppers and onion with mint chutney.", price: 299, vegetarian: true, image: "photo-1567188040759-fb8a883dc6d8" },
    { id: "saffron-paneer", category: "Main Course", name: "Paneer makhani", description: "Paneer simmered in a velvety tomato and cashew gravy.", price: 329, vegetarian: true, image: "photo-1631452180519-c014fe946bc7" },
    { id: "saffron-biryani", category: "Biryani", name: "Awadhi chicken biryani", description: "Fragrant dum-cooked basmati rice, tender chicken and warm spices.", price: 369, vegetarian: false, image: "photo-1563379091339-03246963d96c", sizes: [{ name: "Single", price: 0 }, { name: "Family", price: 220 }], addOns: [{ name: "Boiled egg", price: 25 }, { name: "Extra raita", price: 35 }] },
    { id: "saffron-gulab", category: "Desserts", name: "Gulab jamun", description: "Two warm khoya dumplings soaked in cardamom syrup.", price: 99, vegetarian: true, image: "photo-1666190092159-6da11c3d0c89" },
    { id: "saffron-lassi", category: "Beverages", name: "Mango lassi", description: "Chilled yogurt blended with ripe mango and a pinch of cardamom.", price: 129, vegetarian: true, image: "photo-1527661591475-527312dd65f5" },
  ],
  "sugar-crumb": [
    { id: "sugar-croissant", category: "Starters", name: "Butter croissant", description: "Flaky, golden pastry laminated with cultured butter.", price: 119, vegetarian: true, image: "photo-1555507036-ab1f4038808a" },
    { id: "sugar-sandwich", category: "Main Course", name: "Roasted veggie focaccia", description: "Baked focaccia layered with roasted vegetables and basil pesto.", price: 249, vegetarian: true, image: "photo-1528735602780-2552fd46c7af" },
    { id: "sugar-cake", category: "Desserts", name: "Chocolate fudge cake", description: "Deep cocoa sponge layered with silky chocolate ganache.", price: 199, vegetarian: true, image: "photo-1578985545062-69928b1d9587", sizes: [{ name: "Slice", price: 0 }, { name: "Celebration box", price: 250 }], addOns: [{ name: "Vanilla cream", price: 35 }, { name: "Birthday candle", price: 10 }] },
    { id: "sugar-tart", category: "Desserts", name: "Strawberry tart", description: "Buttery tart shell, vanilla custard and fresh strawberries.", price: 179, vegetarian: true, image: "photo-1488477181946-6428a0291777" },
    { id: "sugar-latte", category: "Beverages", name: "Iced vanilla latte", description: "Double espresso, chilled milk and house vanilla syrup.", price: 169, vegetarian: true, image: "photo-1461023058943-07fcbe16d735" },
  ],
  "sushi-garden": [
    { id: "sushi-edamame", category: "Starters", name: "Sea salt edamame", description: "Steamed young soybeans finished with flaky sea salt.", price: 169, vegetarian: true, image: "photo-1564894809611-1742fc40ed80" },
    { id: "sushi-maki", category: "Main Course", name: "Avocado maki (6 pcs)", description: "Seasoned rice and ripe avocado wrapped in toasted nori.", price: 279, vegetarian: true, image: "photo-1579871494447-9811cf80d66c" },
    { id: "sushi-nigiri", category: "Main Course", name: "Salmon nigiri (4 pcs)", description: "Sushi rice topped with fresh salmon and a touch of wasabi.", price: 399, vegetarian: false, image: "photo-1579871494447-9811cf80d66c", addOns: [{ name: "Extra pickled ginger", price: 25 }, { name: "Miso soup", price: 75 }] },
    { id: "sushi-mochi", category: "Desserts", name: "Mango mochi (2 pcs)", description: "Chewy rice dough wrapped around creamy mango ice cream.", price: 159, vegetarian: true, image: "photo-1563805042-7684c019e1cb" },
    { id: "sushi-tea", category: "Beverages", name: "Jasmine green tea", description: "Delicate green tea leaves scented with jasmine blossoms.", price: 99, vegetarian: true, image: "photo-1544787219-7f47ccb76574" },
  ],
  "taco-loco": [
    { id: "taco-nachos", category: "Starters", name: "Loaded street corn nachos", description: "Corn chips, charred corn, salsa verde and lime crema.", price: 229, vegetarian: true, image: "photo-1513456852971-30c0b8199d4d" },
    { id: "taco-burrito", category: "Main Course", name: "Smoky chicken burrito", description: "Grilled chicken, cilantro rice, black beans and smoky salsa.", price: 319, vegetarian: false, image: "photo-1551504734-5ee1c4a1479b", sizes: [{ name: "Regular", price: 0 }, { name: "Big burrito", price: 90 }], addOns: [{ name: "Guacamole", price: 65 }, { name: "Extra salsa", price: 25 }] },
    { id: "taco-beans", category: "Main Course", name: "Black bean tacos (2 pcs)", description: "Soft tortillas with spiced black beans, slaw and avocado salsa.", price: 249, vegetarian: true, image: "photo-1551504734-5ee1c4a1479b" },
    { id: "taco-churros", category: "Desserts", name: "Cinnamon sugar churros", description: "Golden churros with warm Mexican chocolate dip.", price: 149, vegetarian: true, image: "photo-1624371414361-e670edf6d1d5" },
    { id: "taco-horchata", category: "Beverages", name: "Iced horchata", description: "Cool rice milk with cinnamon and a little vanilla.", price: 119, vegetarian: true, image: "photo-1546173159-315724a31696" },
  ],
};
