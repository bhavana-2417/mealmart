export const recipeCuisines = ["Any", "Indian", "Italian", "Chinese", "Mexican", "Mediterranean", "Japanese", "American"] as const;
export const dietaryOptions = ["No preference", "Vegetarian", "Vegan", "Gluten-free", "Dairy-free"] as const;

export type RecipeRequest = {
  ingredients: string[];
  cuisine: string;
  maxTime: number;
  servings: number;
  dietary: string;
};

export type Recipe = {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  imageQuery: string;
  ingredients: { name: string; quantity: string }[];
  steps: string[];
  substitutions: { missing: string; replacement: string }[];
};

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const boundedText = (value: unknown, max: number) => typeof value === "string" && value.trim().length > 0 && value.trim().length <= max ? value.trim() : null;

export function validateRecipeRequest(value: unknown): RecipeRequest | null {
  if (!isRecord(value) || !Array.isArray(value.ingredients)) return null;
  const ingredients = [...new Set(value.ingredients.map(item => typeof item === "string" ? item.trim().slice(0, 50) : "").filter(Boolean))].slice(0, 15);
  const cuisine = boundedText(value.cuisine, 40);
  const dietary = boundedText(value.dietary, 40);
  const maxTime = Number(value.maxTime);
  const servings = Number(value.servings);
  if (!ingredients.length || !cuisine || !dietary || !recipeCuisines.includes(cuisine as typeof recipeCuisines[number]) || !dietaryOptions.includes(dietary as typeof dietaryOptions[number]) || !Number.isInteger(maxTime) || maxTime < 10 || maxTime > 240 || !Number.isInteger(servings) || servings < 1 || servings > 12) return null;
  return { ingredients, cuisine, maxTime, servings, dietary };
}

export function validateRecipes(value: unknown, expectedServings: number): Recipe[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 3) return null;
  const recipes: Recipe[] = [];
  for (const entry of value) {
    if (!isRecord(entry) || !Array.isArray(entry.ingredients) || !Array.isArray(entry.steps) || !Array.isArray(entry.substitutions)) return null;
    const name = boundedText(entry.name, 90);
    const description = boundedText(entry.description, 280);
    const cuisine = boundedText(entry.cuisine, 40);
    const imageQuery = boundedText(entry.imageQuery, 50);
    const prepMinutes = Number(entry.prepMinutes);
    const cookMinutes = Number(entry.cookMinutes);
    const servings = Number(entry.servings);
    if (!name || !description || !cuisine || !imageQuery || !Number.isInteger(prepMinutes) || prepMinutes < 0 || prepMinutes > 240 || !Number.isInteger(cookMinutes) || cookMinutes < 0 || cookMinutes > 240 || servings !== expectedServings || entry.ingredients.length < 1 || entry.ingredients.length > 20 || entry.steps.length < 2 || entry.steps.length > 12 || entry.substitutions.length > 12) return null;
    const ingredients = entry.ingredients.map(item => isRecord(item) ? { name: boundedText(item.name, 80), quantity: boundedText(item.quantity, 40) } : null);
    const steps = entry.steps.map(step => boundedText(step, 500));
    const substitutions = entry.substitutions.map(item => isRecord(item) ? { missing: boundedText(item.missing, 80), replacement: boundedText(item.replacement, 120) } : null);
    if (ingredients.some(item => !item?.name || !item.quantity) || steps.some(step => !step) || substitutions.some(item => !item?.missing || !item.replacement)) return null;
    recipes.push({ id: `recipe-${recipes.length}-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`, name, description, cuisine, prepMinutes, cookMinutes, servings, imageQuery, ingredients: ingredients as Recipe["ingredients"], steps: steps as string[], substitutions: substitutions as Recipe["substitutions"] });
  }
  return recipes;
}

export function createDemoRecipes(request: RecipeRequest): Recipe[] {
  const main = request.ingredients.slice(0, 5).map(item => safeDemoIngredient(item, request.dietary));
  const extras = main.length < 3 ? ["olive oil", "garlic", "black pepper"].slice(0, 3 - main.length) : [];
  const ingredients = [...main, ...extras].map((name, index) => ({ name, quantity: index === 0 ? `${request.servings} portions` : `${Math.max(1, request.servings)} ${index % 2 ? "tbsp" : "cups"}` }));
  const dish = request.cuisine === "Any" ? "Skillet" : request.cuisine;
  return [
    { id: "demo-1", name: `${dish} ${titleCase(main[0])} skillet`, description: `A comforting, flexible ${request.dietary.toLowerCase() === "no preference" ? "weeknight" : request.dietary.toLowerCase()} meal built around ${main.slice(0, 3).join(", ")}.`, cuisine: request.cuisine === "Any" ? "Home-style" : request.cuisine, prepMinutes: Math.min(15, request.maxTime), cookMinutes: Math.max(5, Math.min(20, request.maxTime - 15)), servings: request.servings, imageQuery: `food,${main[0]}`, ingredients, steps: [`Wash and prepare ${main.join(", ")}. Keep the pieces a similar size so they cook evenly.`, "Warm a pan over medium heat with a little oil. Add aromatics or seasonings you have and stir until fragrant.", `Add ${main[0]} and the remaining ingredients. Cook gently, stirring occasionally, until tender and well seasoned.`, "Taste, adjust salt and spice, then serve warm. Add fresh herbs or a squeeze of citrus if available."], substitutions: [{ missing: "Fresh herbs", replacement: "Use dried herbs, adding them earlier so they have time to release their flavor." }, { missing: "Lemon or lime", replacement: "A small splash of vinegar adds a similar bright finish." }] },
    { id: "demo-2", name: `Quick ${titleCase(main[0])} bowl`, description: `A simple bowl with adaptable seasoning and easy swaps, ready in about ${Math.min(request.maxTime, 30)} minutes.`, cuisine: request.cuisine === "Any" ? "Fusion" : request.cuisine, prepMinutes: Math.min(10, request.maxTime), cookMinutes: Math.max(5, Math.min(20, request.maxTime - 10)), servings: request.servings, imageQuery: `healthy food,${main[0]}`, ingredients, steps: [`Prep ${main.join(", ")} and set out your seasonings.`, "Cook any grains or longer-cooking vegetables first, following their package instructions where relevant.", `Sauté ${main[0]} with the other ingredients until cooked through and nicely browned.`, "Arrange everything in bowls and finish with a little oil, pepper, or a condiment you enjoy."], substitutions: [{ missing: "Rice or grains", replacement: "Use bread, noodles, or extra vegetables as the base." }] },
  ];
}

function titleCase(value: string) { return value.split(/\s+/).map(word => word ? word[0].toUpperCase() + word.slice(1) : word).join(" "); }

function safeDemoIngredient(value: string, dietary: string) {
  const normalized = value.toLowerCase();
  if (["Vegan", "Vegetarian"].includes(dietary) && /\b(chicken|beef|pork|lamb|mutton|fish|salmon|shrimp|prawn|meat|bacon|turkey|egg)\b/.test(normalized)) return "chickpeas";
  if (["Vegan", "Dairy-free"].includes(dietary) && /\b(paneer|cheese|milk|cream|butter|yogurt|yoghurt|ghee)\b/.test(normalized)) return "tofu";
  if (["Vegan"].includes(dietary) && /\b(honey)\b/.test(normalized)) return "maple syrup";
  if (["Gluten-free"].includes(dietary) && /\b(wheat|pasta|bread|flour|noodles)\b/.test(normalized)) return "rice";
  return value;
}
