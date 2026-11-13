import { Recipe, RecipeCategory } from "@/models/recipe";

export type Favorite = {
  recipeId: string;
  title: string;
  imageUrl: string;
  category: RecipeCategory;
  addedAt: number; 
  note?: string; 
};

export function createFavorite(recipe: Recipe): Favorite {
  return {
    recipeId: recipe.id,
    title: recipe.title,
    imageUrl: recipe.imageUrl,
    category: recipe.category,
    addedAt: Date.now(),
  };
}
