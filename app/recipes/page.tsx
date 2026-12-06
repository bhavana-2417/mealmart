import type { Metadata } from "next";
import { RecipeAssistant } from "@/components/recipes/recipe-assistant";

export const metadata: Metadata = {
  title: "Recipe Assistant | MealMart",
  description: "Turn the ingredients you have into a delicious recipe idea.",
};

export default function RecipesPage() {
  return <RecipeAssistant />;
}
